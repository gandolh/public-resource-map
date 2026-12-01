import { randomUUID } from "crypto";
import { sql } from "drizzle-orm";
import { index, integer, primaryKey, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID());

const createdAt = () =>
  text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`);

const updatedAt = () =>
  text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`);

export const place = sqliteTable(
  "place",
  {
    id: id(),
    name: text("name").notNull(),
    description: text("description"),
    category: text("category").notNull(),
    source: text("source").notNull().default("osm"),
    osmType: text("osm_type"),
    osmId: text("osm_id"),
    isManualPin: integer("is_manual_pin", { mode: "boolean" }).notNull().default(false),
    address: text("address"),
    city: text("city").notNull(),
    lat: real("lat").notNull(),
    lng: real("lng").notNull(),
    website: text("website"),
    phone: text("phone"),
    openingHours: text("opening_hours"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    retiredAt: text("retired_at"),
  },
  (t) => [
    uniqueIndex("place_osm_unique")
      .on(t.osmType, t.osmId)
      .where(sql`${t.source} = 'osm'`),
    index("place_lat_lng_idx").on(t.lat, t.lng),
    index("place_city_idx").on(t.city),
  ],
);

export const event = sqliteTable(
  "event",
  {
    id: id(),
    placeId: text("place_id")
      .notNull()
      .references(() => place.id),
    title: text("title").notNull(),
    normalizedTitle: text("normalized_title"),
    description: text("description"),
    category: text("category").notNull(),
    status: text("status").notNull().default("live"),
    startDate: text("start_date").notNull(),
    endDate: text("end_date"),
    buyUrl: text("buy_url"),
    sourceUrl: text("source_url"),
    sourcePlatform: text("source_platform"),
    imageUrl: text("image_url"),
    price: real("price"),
    currency: text("currency"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("event_place_idx").on(t.placeId),
    index("event_status_idx").on(t.status),
    index("event_dedup_idx").on(t.normalizedTitle, t.startDate, t.placeId),
  ],
);

export const eventSource = sqliteTable(
  "event_source",
  {
    id: id(),
    name: text("name").notNull(),
    adapterKey: text("adapter_key").notNull(),
    mechanism: text("mechanism").notNull(),
    url: text("url"),
    city: text("city"),
    enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
    lastStatus: text("last_status"),
    lastEventCount: integer("last_event_count"),
    lastSuccessfulAt: text("last_successful_at"),
    lastRunAt: text("last_run_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [uniqueIndex("event_source_adapter_key_unique").on(t.adapterKey)],
);

export const stagedEvent = sqliteTable(
  "staged_event",
  {
    id: id(),
    sourceId: text("source_id")
      .notNull()
      .references(() => eventSource.id),
    placeId: text("place_id").references(() => place.id),
    eventId: text("event_id").references(() => event.id),
    matchStatus: text("match_status").notNull(),
    status: text("status").notNull().default("new"),
    title: text("title").notNull(),
    normalizedTitle: text("normalized_title"),
    description: text("description"),
    category: text("category"),
    venueName: text("venue_name"),
    rawAddress: text("raw_address"),
    startDate: text("start_date").notNull(),
    endDate: text("end_date"),
    buyUrl: text("buy_url"),
    sourceUrl: text("source_url"),
    sourcePlatform: text("source_platform"),
    imageUrl: text("image_url"),
    price: real("price"),
    currency: text("currency"),
    candidates: text("candidates"),
    payload: text("payload"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    externalKey: text("external_key"),
    lat: real("lat"),
    lng: real("lng"),
    lastSeenAt: text("last_seen_at"),
  },
  (t) => [
    index("staged_event_source_idx").on(t.sourceId),
    index("staged_event_source_key_idx").on(t.sourceId, t.externalKey),
    index("staged_event_place_idx").on(t.placeId),
    index("staged_event_event_idx").on(t.eventId),
    index("staged_event_status_idx").on(t.status),
  ],
);

export const geocodeCache = sqliteTable(
  "geocode_cache",
  {
    id: id(),
    normalizedAddress: text("normalized_address").notNull(),
    city: text("city"),
    lat: real("lat"),
    lng: real("lng"),
    importance: real("importance"),
    granularity: text("granularity"),
    raw: text("raw"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("geocode_cache_address_unique").on(t.normalizedAddress)],
);

export const favoritePlace = sqliteTable(
  "favorite_place",
  {
    id: id(),
    subject: text("subject").notNull(),
    placeId: text("place_id")
      .notNull()
      .references(() => place.id),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("favorite_place_unique").on(t.subject, t.placeId),
    index("favorite_place_subject_idx").on(t.subject),
    index("favorite_place_place_idx").on(t.placeId),
  ],
);

export const favoriteEvent = sqliteTable(
  "favorite_event",
  {
    id: id(),
    subject: text("subject").notNull(),
    eventId: text("event_id")
      .notNull()
      .references(() => event.id),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("favorite_event_unique").on(t.subject, t.eventId),
    index("favorite_event_subject_idx").on(t.subject),
    index("favorite_event_event_idx").on(t.eventId),
  ],
);

export const notification = sqliteTable(
  "notification",
  {
    id: id(),
    subject: text("subject").notNull(),
    kind: text("kind").notNull(),
    placeId: text("place_id").references(() => place.id),
    eventId: text("event_id").references(() => event.id),
    batchId: text("batch_id"),
    title: text("title"),
    body: text("body"),
    readAt: text("read_at"),
    emailedAt: text("emailed_at"),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("notification_subject_event_kind_unique").on(t.subject, t.eventId, t.kind),
    index("notification_subject_idx").on(t.subject),
    index("notification_place_idx").on(t.placeId),
    index("notification_event_idx").on(t.eventId),
  ],
);

export const notificationEvent = sqliteTable(
  "notification_event",
  {
    notificationId: text("notification_id")
      .notNull()
      .references(() => notification.id, { onDelete: "cascade" }),
    eventId: text("event_id")
      .notNull()
      .references(() => event.id),
  },
  (t) => [primaryKey({ columns: [t.notificationId, t.eventId] }), index("notification_event_event_idx").on(t.eventId)],
);
