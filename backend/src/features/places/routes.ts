import type { FastifyPluginAsyncZod } from "@fastify/type-provider-zod";
import { z } from "zod";
import { and, asc, eq, inArray, isNull, sql, getTableColumns, type SQL } from "drizzle-orm";
import { randomUUID } from "crypto";
import { event, place } from "../../db/schema.js";
import type { DB } from "../../db/index.js";
import {
  createPlaceSchema,
  parseCsv,
  placeEventsQuerySchema,
  placesQuerySchema,
  eventSchema,
  placeSchema,
  type SourceRegistry,
} from "@public-resource-map/shared";
import { boundingBox } from "../../lib/geo.js";
import { lensWindow } from "../../lib/time.js";
import { liveInWindow, rowToEvent } from "../events/index.js";
import { rowToPlace } from "./mapper.js";
import { isForeignKeyViolation } from "../../lib/fk.js";
import { requireRole, ROLES } from "../../plugins/auth/index.js";
import { errorBodySchema } from "../../lib/api-error.js";
import { pageOf } from "../../lib/page.js";
import { idParamsSchema } from "../../lib/params.js";
import { eventCredits, eventPublished, placeCredits, placePublished, publicationOf } from "../sources/index.js";

function upcomingCountExpr(db: DB, from: string, to: string, published: SQL | undefined) {
  const sub = db
    .select({ c: sql<number>`count(*)` })
    .from(event)
    .where(and(eq(event.placeId, place.id), liveInWindow(from, to), published));
  return sql<number>`(${sub})`;
}

export interface Options {
  db: DB;
  sources: SourceRegistry;
}

export const placeRoutes: FastifyPluginAsyncZod<Options> = async (app, { db, sources }) => {
  const toPlaces = (rows: Parameters<typeof rowToPlace>[0][], publication = publicationOf(db, sources)) => {
    const credits = placeCredits(db, publication, rows);
    return rows.map((r) => rowToPlace(r, credits.get(r.id) ?? []));
  };

  const listSchema = {
    querystring: placesQuerySchema,
    response: { 200: pageOf(placeSchema), 400: errorBodySchema },
  };
  app.get("/places", { schema: listSchema }, async (req) => {
    const { city, lat, lng, radiusKm, category, lens, page, pageSize } = req.query;

    const { from, to } = lensWindow(lens);
    const publication = publicationOf(db, sources);
    const eventCount = upcomingCountExpr(db, from, to, eventPublished(db, publication));

    const conditions = [isNull(place.retiredAt)];
    const shown = placePublished(db, publication);
    if (shown) conditions.push(shown);
    if (city) conditions.push(eq(place.city, city));
    if (lat !== undefined && lng !== undefined) {
      const box = boundingBox(lat, lng, radiusKm);
      conditions.push(sql`${place.lat} BETWEEN ${box.minLat} AND ${box.maxLat}`);
      conditions.push(sql`${place.lng} BETWEEN ${box.minLng} AND ${box.maxLng}`);
    }

    const categories = parseCsv(category);
    if (categories.length > 0) conditions.push(inArray(place.category, categories));

    if (lens !== "all") conditions.push(sql`${eventCount} > 0`);

    const where = sql.join(conditions, sql` AND `);
    const offset = (page - 1) * pageSize;

    const [rows, countRows] = await Promise.all([
      db
        .select({ ...getTableColumns(place), upcomingEventCount: eventCount })
        .from(place)
        .where(where)
        .orderBy(asc(place.id))
        .limit(pageSize)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)` })
        .from(place)
        .where(where),
    ]);

    return {
      data: toPlaces(rows, publication),
      total: countRows[0]?.count ?? 0,
      page,
      pageSize,
    };
  });

  const eventsSchema = {
    params: idParamsSchema,
    querystring: placeEventsQuerySchema,
    response: { 200: pageOf(eventSchema), 400: errorBodySchema, 404: errorBodySchema },
  };
  app.get("/places/:id/events", { schema: eventsSchema }, async (req, reply) => {
    const publication = publicationOf(db, sources);
    const exists = db
      .select({ id: place.id })
      .from(place)
      .where(and(eq(place.id, req.params.id), isNull(place.retiredAt), placePublished(db, publication)))
      .get();
    if (!exists) {
      return reply.status(404).send({ code: "NOT_FOUND", message: "Place not found" });
    }

    const { lens, limit } = req.query;
    const { from, to } = lensWindow(lens);

    const rows = await db
      .select()
      .from(event)
      .where(and(eq(event.placeId, req.params.id), liveInWindow(from, to), eventPublished(db, publication)))
      .orderBy(asc(event.startDate))
      .limit(limit);

    const credits = eventCredits(
      db,
      publication,
      rows.map((r) => r.id),
    );
    const data = rows.map((r) => rowToEvent(r, credits.get(r.id) ?? null));
    return { data, total: data.length, page: 1, pageSize: limit };
  });

  const oneSchema = { params: idParamsSchema, response: { 200: placeSchema, 404: errorBodySchema } };
  app.get("/places/:id", { schema: oneSchema }, async (req, reply) => {
    const publication = publicationOf(db, sources);
    const row = db
      .select()
      .from(place)
      .where(and(eq(place.id, req.params.id), isNull(place.retiredAt), placePublished(db, publication)))
      .get();

    if (!row) return reply.status(404).send({ code: "NOT_FOUND", message: "Place not found" });
    return toPlaces([row], publication)[0];
  });

  const createSchema = { body: createPlaceSchema, response: { 201: placeSchema, 400: errorBodySchema } };
  app.post("/places", { preValidation: requireRole(ROLES.admin), schema: createSchema }, async (req, reply) => {
    const { lat, lng, ...rest } = req.body;
    const id = randomUUID();

    await db.insert(place).values({ id, lat, lng, ...rest });

    const row = db.select().from(place).where(eq(place.id, id)).get();
    if (!row) throw new Error(`Place ${id} was not found after its insert`);
    return reply.status(201).send(toPlaces([row])[0]);
  });

  const deleteSchema = {
    params: idParamsSchema,
    response: { 204: z.null(), 404: errorBodySchema, 409: errorBodySchema },
  };
  app.delete("/places/:id", { preValidation: requireRole(ROLES.admin), schema: deleteSchema }, async (req, reply) => {
    let result;
    try {
      result = await db.delete(place).where(eq(place.id, req.params.id));
    } catch (err) {
      if (isForeignKeyViolation(err)) {
        return reply.status(409).send({ code: "PLACE_IN_USE", message: "Place is still referenced" });
      }
      throw err;
    }
    if (result.changes === 0) {
      return reply.status(404).send({ code: "NOT_FOUND", message: "Place not found" });
    }
    return reply.status(204).send(null);
  });
};
