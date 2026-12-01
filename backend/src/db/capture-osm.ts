import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadOverpassUrl } from "../config.js";
import {
  CITIES,
  buildOverpassQuery,
  elementsToPlaces,
  overpassFetcher,
  type OsmPlaceInput,
} from "../features/osm/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(__dirname, "fixtures/osm-places.json");
const fetchOverpass = overpassFetcher(loadOverpassUrl());

export interface OsmFixture {
  capturedAt: string;
  source: string;
  places: OsmPlaceInput[];
}

async function withRetry<T>(run: () => Promise<T>, attempts = 4): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await run();
    } catch (err) {
      if (i >= attempts) throw err;
      console.warn(`  ${(err as Error).message}; retrying in ${30 * i}s`);
      await new Promise((r) => setTimeout(r, 30_000 * i));
    }
  }
}

async function capture() {
  const places: OsmPlaceInput[] = [];
  for (const city of Object.values(CITIES)) {
    const response = await withRetry(() => fetchOverpass(buildOverpassQuery(city)));
    const result = elementsToPlaces(response.elements ?? [], city.name);
    console.log(
      `${city.name}: ${response.elements.length} fetched, ${result.places.length} kept ` +
        `(${result.skippedUnnamed} unnamed, ${result.skippedNoGeometry} without a point)`,
    );
    places.push(...result.places);
  }
  places.sort(
    (a, b) => a.city.localeCompare(b.city) || a.osmType.localeCompare(b.osmType) || Number(a.osmId) - Number(b.osmId),
  );
  const fixture: OsmFixture = {
    capturedAt: new Date().toISOString().slice(0, 10),
    source: "© OpenStreetMap contributors, ODbL — via the Overpass API",
    places,
  };
  const rows = fixture.places.map((p) => JSON.stringify(p)).join(",\n");
  fs.writeFileSync(
    out,
    `{"capturedAt":${JSON.stringify(fixture.capturedAt)},"source":${JSON.stringify(fixture.source)},"places":[\n${rows}\n]}\n`,
  );
  console.log(`Wrote ${places.length} places to ${path.relative(process.cwd(), out)}`);
}

capture().catch((err) => {
  console.error("Capture failed:", err);
  process.exit(1);
});
