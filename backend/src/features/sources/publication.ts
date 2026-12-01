import { and, eq, inArray, isNotNull, notInArray, sql, type SQL } from "drizzle-orm";
import { publisherForUrl, type SourceEntry, type SourceId, type SourceRegistry } from "@public-resource-map/shared";
import type { DB } from "../../db/index.js";
import { event, eventSource, place, stagedEvent } from "../../db/schema.js";

export interface Publication {
  registry: SourceRegistry;
  sourceOfRow: Map<string, (SourceEntry & { id: SourceId }) | null>;
  forbiddenRows: string[];
  osmForbidden: boolean;
}

export function publicationOf(db: DB, registry: SourceRegistry): Publication {
  const rows = db.select({ id: eventSource.id, url: eventSource.url }).from(eventSource).all();
  const sourceOfRow = new Map(rows.map((r) => [r.id, publisherForUrl(r.url, registry) ?? null]));
  return {
    registry,
    sourceOfRow,
    forbiddenRows: [...sourceOfRow].flatMap(([id, s]) => (s?.reuse === "forbidden" ? [id] : [])),
    osmForbidden: registry.some((s) => s.kind === "osm" && s.reuse === "forbidden"),
  };
}

function heldBackEventIds(db: DB, p: Publication) {
  return db
    .select({ id: stagedEvent.eventId })
    .from(stagedEvent)
    .where(and(inArray(stagedEvent.sourceId, p.forbiddenRows), isNotNull(stagedEvent.eventId)));
}

export function eventPublished(db: DB, p: Publication): SQL | undefined {
  if (p.forbiddenRows.length === 0) return undefined;
  return notInArray(event.id, heldBackEventIds(db, p));
}

export function placePublished(db: DB, p: Publication): SQL | undefined {
  const conditions: SQL[] = [];
  if (p.osmForbidden) conditions.push(sql`${place.source} <> 'osm'`);
  if (p.forbiddenRows.length > 0) {
    const forbidden = inArray(stagedEvent.sourceId, p.forbiddenRows);
    const venuesOnlyFromForbidden = db
      .select({ id: stagedEvent.placeId })
      .from(stagedEvent)
      .where(and(isNotNull(stagedEvent.eventId), isNotNull(stagedEvent.placeId)))
      .groupBy(stagedEvent.placeId)
      .having(sql`min(${forbidden}) = 1`);
    conditions.push(sql`(${place.source} <> 'event-venue' OR ${notInArray(place.id, venuesOnlyFromForbidden)})`);
  }
  return conditions.length ? and(...conditions) : undefined;
}

export function eventCredits(db: DB, p: Publication, eventIds: string[]): Map<string, SourceId | null> {
  const credits = new Map<string, SourceId | null>(eventIds.map((id) => [id, null]));
  if (eventIds.length === 0) return credits;
  const links = db
    .select({ eventId: stagedEvent.eventId, sourceId: stagedEvent.sourceId })
    .from(stagedEvent)
    .where(inArray(stagedEvent.eventId, eventIds))
    .all();
  for (const { eventId, sourceId } of links) {
    const source = p.sourceOfRow.get(sourceId);
    if (eventId && source) credits.set(eventId, source.id);
  }
  return credits;
}

export function placeCredits(
  db: DB,
  p: Publication,
  places: { id: string; source: string }[],
): Map<string, SourceId[]> {
  const osm = p.registry.filter((s) => s.kind === "osm").map((s) => s.id);
  const found = new Map<string, Set<SourceId>>();
  const venueIds = places.filter((r) => r.source === "event-venue").map((r) => r.id);
  if (venueIds.length > 0) {
    const links = db
      .selectDistinct({ placeId: stagedEvent.placeId, sourceId: stagedEvent.sourceId })
      .from(stagedEvent)
      .where(and(inArray(stagedEvent.placeId, venueIds), isNotNull(stagedEvent.eventId)))
      .all();
    for (const { placeId, sourceId } of links) {
      const source = p.sourceOfRow.get(sourceId);
      if (!placeId || !source || source.reuse === "forbidden") continue;
      found.set(placeId, (found.get(placeId) ?? new Set()).add(source.id));
    }
  }
  const order = (ids: Set<SourceId>) => p.registry.map((s) => s.id).filter((id) => ids.has(id));
  return new Map(places.map((r) => [r.id, r.source === "osm" ? osm : order(found.get(r.id) ?? new Set<SourceId>())]));
}

export function isEventHeldBack(db: DB, p: Publication, eventId: string): boolean {
  if (p.forbiddenRows.length === 0) return false;
  const row = db
    .select({ id: stagedEvent.id })
    .from(stagedEvent)
    .where(and(eq(stagedEvent.eventId, eventId), inArray(stagedEvent.sourceId, p.forbiddenRows)))
    .get();
  return row !== undefined;
}
