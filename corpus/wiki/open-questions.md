---
summary: One open item: per-layer modules wait for a second layer. The basemap tiles' terms were read on 2026-11-28 (both permitted), with one thing to check, CARTO's key parameter; the 2026-11-04 drops and the iaBilet rule stay settled.
updated: 2026-11-28
---

# Open Questions

Only genuinely unresolved questions. Delete an entry the moment it's answered — its history goes in `log.md`. For decided items, see [decisions.md](decisions.md).

## The basemap tiles' terms (2026-11-12), read 2026-11-28

Read on 2026-11-28, in the owner's grill of open questions: both allow the map's use, so `osm-tiles` and
`carto` are `permitted` with `termsCheckedOn` set, and `DATA_SOURCES.md` lost their carve-out. The OSM tile
policy allows browser viewing with visible credit and the Referer kept, which the estate's
`strict-origin-when-cross-origin` header does; it forbids bulk or offline download and pre-seeding past the view.
CARTO's terms (last updated 2026-09-29) need a key, allow 5 million requests a month for non-commercial use, and
ask for credit to both OpenStreetMap and CARTO, which `mapCredits` gives.

One thing to check, not a question: CARTO's basemaps page shows the key as `?key=`, and `ui/app/lib/map.ts` sends
`?api_key=`. Whoever next touches the map confirms which one CARTO reads, on a tile request with the key set.

## Per-layer modules (2026-11-12)

The globe app the source registry came from keeps one module per data layer. Not now: prm has
one layer of places, with events inside places, and modules pay off at several layers. Revisit
when a second layer arrives (a transit or air-quality overlay, say).
