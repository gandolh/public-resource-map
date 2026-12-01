import { ApiError } from "../../lib/api-error.js";
import { randomUUID } from "node:crypto";
import { and, eq, gte, inArray, isNull, sql } from "drizzle-orm";
import type { OsmSyncResult } from "@public-resource-map/shared";
import type { DB } from "../../db/index.js";
import { event, place, stagedEvent } from "../../db/schema.js";
import { OVERPASS_TAG_FILTERS, mapTagsToCategory, type OsmTags } from "./categories.js";

export interface CityConfig {
  key: string;
  name: string;
  osmRelation: number;
  bbox: { south: number; west: number; north: number; east: number };
}

export const CITIES: Record<string, CityConfig> = {
  timisoara: {
    key: "timisoara",
    name: "Timișoara",
    osmRelation: 6927733,
    bbox: { south: 45.68, west: 21.1, north: 45.81, east: 21.31 },
  },
  bucuresti: {
    key: "bucuresti",
    name: "București",
    osmRelation: 377733,
    bbox: { south: 44.33, west: 25.96, north: 44.55, east: 26.23 },
  },
};

function normalizeKey(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function resolveCity(input: string): CityConfig | null {
  const norm = normalizeKey(input);
  if (CITIES[norm]) return CITIES[norm];
  for (const city of Object.values(CITIES)) {
    if (normalizeKey(city.name) === norm) return city;
  }
  return null;
}

const OVERPASS_RELATION_AREA = 3_600_000_000;

const OVERPASS_QUERY_TIMEOUT_S = 90;
export const OVERPASS_HTTP_TIMEOUT_MS = 100_000;

export function buildOverpassQuery(city: Pick<CityConfig, "osmRelation">): string {
  const area = `area(id:${OVERPASS_RELATION_AREA + city.osmRelation})->.city;`;
  const clauses = OVERPASS_TAG_FILTERS.flatMap((filter) => [
    `  node${filter}(area.city);`,
    `  way${filter}(area.city);`,
    `  relation${filter}(area.city);`,
  ]).join("\n");
  return `[out:json][timeout:${OVERPASS_QUERY_TIMEOUT_S}];\n${area}\n(\n${clauses}\n);\nout center tags;`;
}

export interface OverpassElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  geometry?: Array<{ lat: number; lon: number }>;
  tags?: OsmTags;
}

export interface OverpassResponse {
  elements: OverpassElement[];
}

export type OverpassFetcher = (query: string, signal?: AbortSignal) => Promise<OverpassResponse>;

export const overpassFetcher =
  (url: string): OverpassFetcher =>
  async (query, signal = AbortSignal.timeout(OVERPASS_HTTP_TIMEOUT_MS)) => {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "public-resource-map/0.1 (POC; OSM ODbL ingestion)",
      },
      body: `data=${encodeURIComponent(query)}`,
      signal,
    });
    if (!res.ok) {
      throw new Error(`Overpass request failed (${res.status})`);
    }
    return (await res.json()) as OverpassResponse;
  };

export interface LatLng {
  lat: number;
  lng: number;
}

export function centroid(points: LatLng[]): LatLng {
  if (points.length === 0) throw new Error("centroid: empty point list");
  if (points.length === 1) return points[0];

  const mean = (): LatLng => ({
    lat: points.reduce((s, p) => s + p.lat, 0) / points.length,
    lng: points.reduce((s, p) => s + p.lng, 0) / points.length,
  });

  if (points.length === 2) return mean();

  let area = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < points.length; i++) {
    const p0 = points[i];
    const p1 = points[(i + 1) % points.length];
    const cross = p0.lng * p1.lat - p1.lng * p0.lat;
    area += cross;
    cx += (p0.lng + p1.lng) * cross;
    cy += (p0.lat + p1.lat) * cross;
  }
  area /= 2;
  if (Math.abs(area) < 1e-12) return mean();
  return { lng: cx / (6 * area), lat: cy / (6 * area) };
}

export function elementCoords(el: OverpassElement): LatLng | null {
  if (typeof el.lat === "number" && typeof el.lon === "number") {
    return { lat: el.lat, lng: el.lon };
  }
  if (el.center) return { lat: el.center.lat, lng: el.center.lon };
  if (el.geometry && el.geometry.length > 0) {
    return centroid(el.geometry.map((g) => ({ lat: g.lat, lng: g.lon })));
  }
  return null;
}

function composeAddress(tags: OsmTags): string | null {
  const street = tags["addr:street"];
  const houseNumber = tags["addr:housenumber"];
  const city = tags["addr:city"];
  const parts = [[street, houseNumber].filter(Boolean).join(" "), city].filter((p) => p && p.length > 0);
  return parts.length > 0 ? parts.join(", ") : null;
}

export interface OsmPlaceInput {
  name: string;
  description: string | null;
  category: string;
  osmType: string;
  osmId: string;
  address: string | null;
  city: string;
  lat: number;
  lng: number;
  website: string | null;
  phone: string | null;
  openingHours: string | null;
}

export interface NormalizeResult {
  places: OsmPlaceInput[];
  skippedUnnamed: number;
  skippedNoGeometry: number;
}

export function elementsToPlaces(elements: OverpassElement[], cityName: string): NormalizeResult {
  const places: OsmPlaceInput[] = [];
  let skippedUnnamed = 0;
  let skippedNoGeometry = 0;

  for (const el of elements) {
    const tags = el.tags ?? {};
    const name = tags.name;
    if (!name || name.trim().length === 0) {
      skippedUnnamed++;
      continue;
    }
    const coords = elementCoords(el);
    if (!coords) {
      skippedNoGeometry++;
      continue;
    }
    places.push({
      name,
      description: null,
      category: mapTagsToCategory(tags),
      osmType: el.type,
      osmId: String(el.id),
      address: composeAddress(tags),
      city: cityName,
      lat: coords.lat,
      lng: coords.lng,
      website: tags.website ?? tags["contact:website"] ?? null,
      phone: tags.phone ?? tags["contact:phone"] ?? null,
      openingHours: tags.opening_hours ?? null,
    });
  }

  return { places, skippedUnnamed, skippedNoGeometry };
}

export interface UpsertResult {
  inserted: number;
  updated: number;
  skippedProtected: number;
  unretired: number;
}

export async function upsertOsmPlaces(db: DB, places: OsmPlaceInput[]): Promise<UpsertResult> {
  let inserted = 0;
  let updated = 0;
  let skippedProtected = 0;
  let unretired = 0;

  for (const p of places) {
    const existing = db
      .select()
      .from(place)
      .where(and(eq(place.source, "osm"), eq(place.osmType, p.osmType), eq(place.osmId, p.osmId)))
      .get();

    if (existing) {
      if (existing.isManualPin) {
        skippedProtected++;
        continue;
      }
      await db
        .update(place)
        .set({
          name: p.name,
          description: p.description,
          category: p.category,
          address: p.address,
          city: p.city,
          lat: p.lat,
          lng: p.lng,
          website: p.website,
          phone: p.phone,
          openingHours: p.openingHours,
          retiredAt: null,
          updatedAt: sql`(datetime('now'))`,
        })
        .where(eq(place.id, existing.id));
      updated++;
      if (existing.retiredAt) unretired++;
    } else {
      await db.insert(place).values({
        id: randomUUID(),
        source: "osm",
        isManualPin: false,
        ...p,
      });
      inserted++;
    }
  }

  return { inserted, updated, skippedProtected, unretired };
}

export const RETIRE_MAX_SHARE = 0.1;

export interface RetireResult {
  retired: number;
  retirementHeld: number;
  eventsToReview: number;
}

export async function retireMissingPlaces(
  db: DB,
  cityName: string,
  seen: OsmPlaceInput[],
  now: string,
): Promise<RetireResult> {
  const seenKeys = new Set(seen.map((p) => `${p.osmType}/${p.osmId}`));
  const listed = db
    .select({ id: place.id, osmType: place.osmType, osmId: place.osmId, isManualPin: place.isManualPin })
    .from(place)
    .where(and(eq(place.source, "osm"), eq(place.city, cityName), isNull(place.retiredAt)))
    .all();
  const missing = listed.filter((p) => !p.isManualPin && !seenKeys.has(`${p.osmType}/${p.osmId}`));
  if (missing.length === 0) return { retired: 0, retirementHeld: 0, eventsToReview: 0 };
  if (missing.length > listed.length * RETIRE_MAX_SHARE) {
    return { retired: 0, retirementHeld: missing.length, eventsToReview: 0 };
  }

  const ids = missing.map((p) => p.id);
  db.update(place).set({ retiredAt: now, updatedAt: now }).where(inArray(place.id, ids)).run();
  return { retired: ids.length, retirementHeld: 0, eventsToReview: await reviewEventsAt(db, ids, now) };
}

async function reviewEventsAt(db: DB, placeIds: string[], now: string): Promise<number> {
  const upcoming = db
    .select({ id: event.id, placeName: place.name })
    .from(event)
    .innerJoin(place, eq(place.id, event.placeId))
    .where(
      and(
        inArray(event.placeId, placeIds),
        eq(event.status, "live"),
        gte(sql`coalesce(${event.endDate}, ${event.startDate})`, now),
      ),
    )
    .all();
  let sent = 0;
  for (const e of upcoming) {
    const rows = db
      .select({ id: stagedEvent.id, payload: stagedEvent.payload })
      .from(stagedEvent)
      .where(and(eq(stagedEvent.eventId, e.id), eq(stagedEvent.status, "accepted")))
      .all();
    for (const row of rows) {
      const payload = row.payload ? (JSON.parse(row.payload) as Record<string, unknown>) : {};
      payload.issues = `Its place, ${e.placeName}, is no longer in OpenStreetMap and was retired. Pick a place or drop a pin.`;
      db.update(stagedEvent)
        .set({
          status: "changed",
          placeId: null,
          matchStatus: "unmatched",
          candidates: null,
          lat: null,
          lng: null,
          payload: JSON.stringify(payload),
          updatedAt: now,
        })
        .where(eq(stagedEvent.id, row.id))
        .run();
      sent++;
    }
  }
  return sent;
}

export interface SyncDeps {
  fetchOverpass: OverpassFetcher;
  timeoutMs?: number;
}

export class OverpassTimeoutError extends ApiError {
  constructor(city: string, timeoutMs: number) {
    super(
      "OVERPASS_TIMEOUT",
      `Overpass did not answer within ${Math.round(timeoutMs / 1000)} s, so ${city} was not synced. ` +
        "Nothing changed; try again later.",
    );
    this.name = "OverpassTimeoutError";
  }
}

export class SyncInProgressError extends ApiError {
  constructor(city: string) {
    super("SYNC_IN_PROGRESS", `An OSM sync of ${city} is already running. Wait for it to finish.`);
    this.name = "SyncInProgressError";
  }
}

const syncing = new Set<string>();

export async function syncOsmForCity(db: DB, city: CityConfig, deps: SyncDeps): Promise<OsmSyncResult> {
  if (syncing.has(city.key)) throw new SyncInProgressError(city.name);
  syncing.add(city.key);
  try {
    return await runSync(db, city, deps);
  } finally {
    syncing.delete(city.key);
  }
}

async function runSync(db: DB, city: CityConfig, deps: SyncDeps): Promise<OsmSyncResult> {
  const fetcher = deps.fetchOverpass;
  const timeoutMs = deps.timeoutMs ?? OVERPASS_HTTP_TIMEOUT_MS;
  const signal = AbortSignal.timeout(timeoutMs);
  const query = buildOverpassQuery(city);
  let response: OverpassResponse;
  try {
    response = await fetcher(query, signal);
  } catch (err) {
    if (signal.aborted) throw new OverpassTimeoutError(city.name, timeoutMs);
    throw err;
  }
  const elements = response.elements ?? [];

  const { places, skippedUnnamed, skippedNoGeometry } = elementsToPlaces(elements, city.name);
  const { inserted, updated, skippedProtected, unretired } = await upsertOsmPlaces(db, places);
  const { retired, retirementHeld, eventsToReview } = await retireMissingPlaces(
    db,
    city.name,
    places,
    new Date().toISOString(),
  );

  return {
    city: city.name,
    fetched: elements.length,
    upserted: inserted + updated,
    inserted,
    updated,
    skippedUnnamed,
    skippedNoGeometry,
    skippedProtected,
    retired,
    unretired,
    retirementHeld,
    eventsToReview,
  };
}
