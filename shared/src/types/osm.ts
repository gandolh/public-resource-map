import { z } from "zod";

/**
 * Admin OSM-sync contract. A caller POSTs `{ city }` (either a city
 * key like `"timisoara"` or its display name `"Timișoara"`); the backend runs
 * an Overpass query for that city and upserts `source:osm` places, then returns
 * a summary of what changed. See `backend/src/lib/osm-sync.ts` for the cities +
 * bounding boxes and `osm-categories.ts` for the tag → PlaceCategory map.
 */
export const osmSyncRequestSchema = z.object({
  city: z.string().min(1),
});

export type OsmSyncRequest = z.infer<typeof osmSyncRequestSchema>;

export const osmSyncResultSchema = z.object({
  city: z.string(),
  fetched: z.number(),
  upserted: z.number(),
  inserted: z.number(),
  updated: z.number(),
  skippedUnnamed: z.number(),
  skippedNoGeometry: z.number(),
  skippedProtected: z.number(),
  retired: z.number(),
  unretired: z.number(),
  retirementHeld: z.number(),
  eventsToReview: z.number(),
});

export type OsmSyncResult = z.infer<typeof osmSyncResultSchema>;
