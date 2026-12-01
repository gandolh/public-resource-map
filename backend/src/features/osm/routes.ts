import type { FastifyPluginAsyncZod } from "@fastify/type-provider-zod";
import { osmSyncRequestSchema, osmSyncResultSchema } from "@public-resource-map/shared";
import { resolveCity, syncOsmForCity, type SyncDeps } from "./sync.js";
import type { DB } from "../../db/index.js";
import { errorBodySchema } from "../../lib/api-error.js";
import { requireRole, ROLES } from "../../plugins/auth/index.js";

export interface Options {
  db: DB;
  osm: SyncDeps;
}

const syncSchema = {
  body: osmSyncRequestSchema,
  response: {
    200: osmSyncResultSchema,
    400: errorBodySchema,
    409: errorBodySchema,
    504: errorBodySchema,
  },
};

export const adminOsmRoutes: FastifyPluginAsyncZod<Options> = async (app, { db, osm: deps }) => {
  app.post("/admin/osm/sync", { preValidation: requireRole(ROLES.admin), schema: syncSchema }, async (req, reply) => {
    const city = resolveCity(req.body.city);
    if (!city) {
      return reply.status(400).send({ code: "UNKNOWN_CITY", message: `Unknown city: ${req.body.city}` });
    }

    return syncOsmForCity(db, city, deps);
  });
};
