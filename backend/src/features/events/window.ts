import { and, eq, gte, lte, sql, type SQL } from "drizzle-orm";
import { event } from "../../db/schema.js";

export function liveInWindow(from: string, to: string): SQL {
  const window = and(
    eq(event.status, "live"),
    lte(event.startDate, to),
    gte(sql`coalesce(${event.endDate}, ${event.startDate})`, from),
  );
  if (!window) throw new Error("and() of three conditions came back empty");
  return window;
}

export function pastAt(now: string): SQL {
  const past = and(eq(event.status, "live"), sql`coalesce(${event.endDate}, ${event.startDate}) < ${now}`);
  if (!past) throw new Error("and() of two conditions came back empty");
  return past;
}
