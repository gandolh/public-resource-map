import type { Event, SourceId } from "@public-resource-map/shared";
import type { event } from "../../db/schema.js";

export function rowToEvent(row: typeof event.$inferSelect, credit: SourceId | null): Event {
  return {
    id: row.id,
    placeId: row.placeId,
    title: row.title,
    description: row.description,
    category: row.category as Event["category"],
    status: row.status as Event["status"],
    startDate: row.startDate,
    endDate: row.endDate,
    buyUrl: row.buyUrl,
    sourceUrl: row.sourceUrl,
    sourcePlatform: row.sourcePlatform,
    imageUrl: row.imageUrl,
    price: row.price,
    currency: row.currency,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    credit,
  };
}
