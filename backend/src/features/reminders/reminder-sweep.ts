import { and, eq, gte, lt } from "drizzle-orm";
import type { SourceRegistry } from "@public-resource-map/shared";
import type { DB } from "../../db/index.js";
import { eventPublished, publicationOf } from "../sources/index.js";
import { event, favoriteEvent, notification } from "../../db/schema.js";
import { zonedParts, zonedTimeToInstant } from "../../lib/time.js";

export function runReminderSweep(now: Date, db: DB, sources: SourceRegistry): number {
  const today = zonedParts(now);
  const tomorrow = new Date(Date.UTC(today.year, today.month - 1, today.day + 1));
  const after = new Date(Date.UTC(today.year, today.month - 1, today.day + 2));
  const from = zonedTimeToInstant(
    tomorrow.getUTCFullYear(),
    tomorrow.getUTCMonth() + 1,
    tomorrow.getUTCDate(),
  ).toISOString();
  const to = zonedTimeToInstant(after.getUTCFullYear(), after.getUTCMonth() + 1, after.getUTCDate()).toISOString();

  const due = db
    .select({ subject: favoriteEvent.subject, eventId: event.id, placeId: event.placeId })
    .from(favoriteEvent)
    .innerJoin(event, eq(event.id, favoriteEvent.eventId))
    .where(
      and(
        eq(event.status, "live"),
        gte(event.startDate, from),
        lt(event.startDate, to),
        eventPublished(db, publicationOf(db, sources)),
      ),
    )
    .all();
  if (due.length === 0) return 0;

  const result = db
    .insert(notification)
    .values(due.map((d) => ({ ...d, kind: "reminder", createdAt: now.toISOString() })))
    .onConflictDoNothing()
    .run();
  return result.changes;
}

export const SWEEP_HOUR = 9;

export function startReminderSweep(
  db: DB,
  sources: SourceRegistry,
  log: (msg: string) => void,
  afterRun: () => void = () => {},
): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const run = () => {
    try {
      const n = runReminderSweep(new Date(), db, sources);
      if (n > 0) log(`reminder sweep: ${n} reminder(s) written`);
    } catch (err) {
      log(`reminder sweep failed: ${err instanceof Error ? err.message : String(err)}`);
    }
    afterRun();
  };
  const schedule = () => {
    const now = new Date();
    const p = zonedParts(now);
    let next = zonedTimeToInstant(p.year, p.month, p.day, SWEEP_HOUR);
    if (next <= now) {
      const d = new Date(Date.UTC(p.year, p.month - 1, p.day + 1));
      next = zonedTimeToInstant(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), SWEEP_HOUR);
    }
    timer = setTimeout(() => {
      run();
      schedule();
    }, next.getTime() - now.getTime());
    timer.unref?.();
  };
  run();
  schedule();
  return () => clearTimeout(timer);
}
