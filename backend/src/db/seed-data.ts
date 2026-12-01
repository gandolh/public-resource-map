import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { event, favoriteEvent, favoritePlace, notification, notificationEvent, place, stagedEvent } from "./schema.js";
import type { DB } from "./index.js";
import { zonedParts, zonedTimeToInstant } from "../lib/time.js";
import { notifyNewEvents } from "../features/reminders/index.js";
import type { OsmPlaceInput } from "../features/osm/index.js";
import { SEED, osmKey, seedId } from "./seed-ids.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const TM = "Timișoara";

export const fixture = JSON.parse(fs.readFileSync(path.resolve(__dirname, "fixtures/osm-places.json"), "utf8")) as {
  capturedAt: string;
  places: OsmPlaceInput[];
};

const osmPlaces = fixture.places.map((p) => ({
  ...p,
  id: seedId(osmKey(p.osmType, p.osmId)),
  source: "osm" as const,
}));

const venues = [
  {
    id: SEED.places.tmPiataVictoriei,
    name: "Piața Victoriei",
    category: "other",
    source: "event-venue" as const,
    city: TM,
    address: "Piața Victoriei, Timișoara",
    lat: 45.7536,
    lng: 21.2257,
  },
];

function osm(element: string): string {
  const [osmType, osmId] = element.split("/");
  const id = seedId(osmKey(osmType, osmId));
  if (!osmPlaces.some((p) => p.id === id)) {
    throw new Error(`OSM ${element} is not in the fixture; re-point its seed events`);
  }
  return id;
}

const PLACE = {
  tmArtMuseum: osm("node/2634652196"),
  tmTheatre: osm("way/194401985"),
  tmStudentCulture: osm("way/463593723"),
  tmCountyLibrary: osm("way/24564874"),
  tmRozelor: osm("relation/1250434"),
  tmCityHall: osm("way/194845432"),
  buArtMuseum: osm("node/2634652837"),
  buAteneu: osm("way/16291602"),
  buVillageMuseum: osm("way/29701978"),
  buCismigiu: osm("way/16291869"),
};

function seedEvents(now: Date) {
  const today = zonedParts(now);
  const at = (dayOffset: number, hour: number, minute = 0) =>
    zonedTimeToInstant(today.year, today.month, today.day + dayOffset, hour, minute).toISOString();
  const SAT = (6 - today.weekday + 7) % 7;
  const SUN = SAT + 1;

  return [
    {
      placeId: PLACE.tmArtMuseum,
      title: "Corneliu Baba — Portretul târziu",
      description: "Expoziție temporară din colecția de artă modernă a muzeului.",
      category: "exhibition",
      startDate: at(0, 19, 0),
      buyUrl: "https://muzeuldeartatm.ro/bilete",
      sourceUrl: "https://muzeuldeartatm.ro/expozitii",
      sourcePlatform: "Muzeul de Artă Timișoara",
      price: 20,
      currency: "RON",
    },
    {
      placeId: PLACE.tmArtMuseum,
      title: "Tur ghidat: Colecția Banat",
      category: "workshop",
      startDate: at(SUN, 11, 0),
      buyUrl: null,
      sourcePlatform: "Muzeul de Artă Timișoara",
      price: 0,
      currency: "RON",
    },
    {
      placeId: PLACE.tmArtMuseum,
      title: "Noaptea Muzeelor Deschise",
      category: "festival",
      startDate: at(17, 18, 30),
      buyUrl: null,
      sourcePlatform: "Centrul de Proiecte Timișoara",
    },
    {
      placeId: PLACE.tmTheatre,
      title: "O scrisoare pierdută",
      category: "theater",
      startDate: at(SAT, 19, 0),
      buyUrl: "https://tntimisoara.com/bilete",
      sourcePlatform: "Teatrul Național Timișoara",
      price: 45,
      currency: "RON",
    },
    {
      placeId: PLACE.tmTheatre,
      title: "Livada de vișini",
      category: "theater",
      startDate: at(SAT + 7, 19, 0),
      buyUrl: "https://tntimisoara.com/bilete",
      sourcePlatform: "Teatrul Național Timișoara",
      price: 45,
      currency: "RON",
    },
    {
      placeId: PLACE.tmStudentCulture,
      title: "Atelier de fotografie urbană",
      category: "workshop",
      startDate: at(SAT, 10, 30),
      buyUrl: null,
      sourcePlatform: "Casa de Cultură a Studenților",
      price: 0,
      currency: "RON",
    },
    {
      placeId: SEED.places.tmPiataVictoriei,
      title: "Seară de muzică veche bănățeană",
      category: "concert",
      startDate: at(SUN, 18, 0),
      buyUrl: null,
      sourcePlatform: "Primăria Timișoara",
    },
    {
      placeId: PLACE.tmCountyLibrary,
      title: "Lansare de carte: Banatul în hărți",
      category: "community",
      startDate: at(3, 17, 0),
      buyUrl: null,
      sourcePlatform: "Biblioteca Județeană Timiș",
    },
    {
      placeId: PLACE.tmRozelor,
      title: "Concert în aer liber — Fanfara Banatului",
      category: "concert",
      startDate: at(SUN, 17, 0),
      buyUrl: null,
      sourcePlatform: "Primăria Timișoara",
    },
    {
      placeId: PLACE.tmCityHall,
      title: "Dezbatere publică: bugetul local",
      category: "community",
      startDate: at(5, 16, 0),
      buyUrl: null,
      sourceUrl: "https://primariatm.ro/anunturi",
      sourcePlatform: "Primăria Timișoara",
    },
    {
      placeId: PLACE.buArtMuseum,
      title: "Grigorescu — lucrări din depozit",
      category: "exhibition",
      startDate: at(0, 18, 0),
      buyUrl: "https://mnar.arts.ro/bilete",
      sourcePlatform: "MNAR",
      price: 35,
      currency: "RON",
    },
    {
      placeId: PLACE.buAteneu,
      title: "Filarmonica George Enescu — Brahms",
      category: "concert",
      startDate: at(SAT, 19, 0),
      buyUrl: "https://fge.org.ro/bilete",
      sourcePlatform: "Filarmonica George Enescu",
      price: 80,
      currency: "RON",
    },
    {
      placeId: PLACE.buVillageMuseum,
      title: "Târgul meșterilor populari",
      category: "festival",
      startDate: at(SUN, 10, 0),
      buyUrl: null,
      sourcePlatform: "Muzeul Satului",
    },
    {
      placeId: PLACE.buCismigiu,
      title: "Alergare comunitară de dimineață",
      category: "sport",
      startDate: at(SAT, 8, 30),
      buyUrl: null,
      sourcePlatform: "Primăria Municipiului București",
    },
    {
      placeId: PLACE.buArtMuseum,
      title: "Brâncuși și contemporanii săi — expoziție temporară",
      category: "exhibition",
      startDate: at(-14, 10, 0),
      endDate: at(40, 18, 0),
      buyUrl: "https://mnar.arts.ro/bilete",
      sourcePlatform: "MNAR",
      price: 40,
      currency: "RON",
    },
  ];
}

const CHUNK = 500;

export interface SeedOptions {
  now?: Date;
  demoSubject?: string;
}

export interface SeedResult {
  places: number;
  events: number;
  demo: boolean;
}

export function seedDatabase(db: DB, { now = new Date(), demoSubject }: SeedOptions = {}): SeedResult {
  const events = seedEvents(now).map((e) => ({
    id: seedId(`event:${e.title}`),
    status: "live" as const,
    endDate: null,
    imageUrl: null,
    description: null,
    sourceUrl: null,
    price: null,
    currency: null,
    ...e,
  }));

  db.transaction((tx) => {
    tx.delete(notificationEvent).run();
    tx.delete(notification).run();
    tx.delete(favoriteEvent).run();
    tx.delete(favoritePlace).run();
    tx.delete(stagedEvent).run();
    tx.delete(event).run();
    tx.delete(place).run();

    const places = [...osmPlaces, ...venues];
    for (let i = 0; i < places.length; i += CHUNK) {
      tx.insert(place)
        .values(places.slice(i, i + CHUNK))
        .run();
    }
    tx.insert(event).values(events).run();
  });

  const demo = demoSubject?.trim();
  if (demo) {
    db.insert(favoritePlace)
      .values([
        { subject: demo, placeId: PLACE.tmArtMuseum },
        { subject: demo, placeId: PLACE.buArtMuseum },
      ])
      .run();
    const saved = events.find((e) => e.placeId === PLACE.tmTheatre);
    if (!saved) throw new Error("The seed has no event at the theatre to save");
    db.insert(favoriteEvent).values({ subject: demo, eventId: saved.id }).run();
    notifyNewEvents(
      db,
      events.filter((e) => e.placeId === PLACE.tmArtMuseum).map((e) => ({ eventId: e.id, placeId: e.placeId })),
      now,
    );
  }

  return { places: osmPlaces.length + venues.length, events: events.length, demo: Boolean(demo) };
}
