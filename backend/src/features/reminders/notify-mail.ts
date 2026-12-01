import { and, asc, eq, gte, isNull, sql } from "drizzle-orm";
import type { DB } from "../../db/index.js";
import { event, notification, notificationEvent, place } from "../../db/schema.js";
import { WardUnavailableError } from "../../plugins/auth/index.js";
import { APP_TZ, zonedParts } from "../../lib/time.js";

export interface MailMessage {
  mailSubject: string;
  text: string;
}

export type SendNotification = (
  userId: string,
  message: MailMessage,
) => Promise<{ sent: boolean; reason?: "not_linked" }>;
export interface MailLog {
  info(msg: string): void;
  error(obj: object, msg: string): void;
}

export const MAIL_BATCH = 500;
const MAX_LISTED = 20;

const dayFmt = new Intl.DateTimeFormat("ro-RO", {
  timeZone: APP_TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
});
const clockFmt = new Intl.DateTimeFormat("ro-RO", {
  timeZone: APP_TZ,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const plural = new Intl.PluralRules("ro");

export function oneLine(text: string, max = 200): string {
  // eslint-disable-next-line no-control-regex
  const flat = text.replace(/[\u0000-\u001f\u007f\s]+/g, " ").trim();
  return flat.length <= max ? flat : `${flat.slice(0, max - 1).trimEnd()}…`;
}

const sameBucharestDay = (a: Date, b: Date) => {
  const x = zonedParts(a);
  const y = zonedParts(b);
  return x.year === y.year && x.month === y.month && x.day === y.day;
};

interface Listed {
  title: string;
  startDate: string;
}

export function newEventsMail(placeName: string, events: Listed[], link: string) {
  const n = events.length;
  const form = plural.select(n);
  const headline =
    form === "one"
      ? `${n} eveniment nou la ${placeName}`
      : form === "few"
        ? `${n} evenimente noi la ${placeName}`
        : `${n} de evenimente noi la ${placeName}`;
  const lines = events.slice(0, MAX_LISTED).map((e) => {
    const at = new Date(e.startDate);
    return `- ${oneLine(e.title, 300)}, ${dayFmt.format(at)}, ${clockFmt.format(at)}`;
  });
  if (n > MAX_LISTED) lines.push(`- și încă ${n - MAX_LISTED}`);
  return {
    mailSubject: oneLine(headline),
    text: `${oneLine(headline, 1000)}:\n\n${lines.join("\n")}\n\nVezi locul: ${link}\n`,
  };
}

export function reminderMail(title: string, placeName: string, startDate: string, link: string, now: Date) {
  const at = new Date(startDate);
  const day = sameBucharestDay(at, now) ? "Azi" : "Mâine";
  const headline = `${day}: ${oneLine(title, 300)}, la ${placeName}`;
  return {
    mailSubject: oneLine(headline),
    text: `${oneLine(headline, 1000)}.\nÎncepe ${dayFmt.format(at)}, la ${clockFmt.format(at)}.\n\nVezi locul: ${link}\n`,
  };
}

type Row = {
  id: string;
  subject: string;
  kind: string;
  eventId: string | null;
  placeId: string | null;
  placeName: string | null;
  placeRetiredAt: string | null;
};

function compose(db: DB, row: Row, now: Date, base: string): MailMessage | null {
  if (!row.placeId || !row.placeName || row.placeRetiredAt) return null;
  const link = `${base}/places/${row.placeId}`;
  const nowIso = now.toISOString();

  if (row.kind === "reminder") {
    if (!row.eventId) return null;
    const e = db
      .select({ title: event.title, startDate: event.startDate, status: event.status })
      .from(event)
      .where(eq(event.id, row.eventId))
      .get();
    if (!e || e.status !== "live" || e.startDate <= nowIso) return null;
    return reminderMail(e.title, row.placeName, e.startDate, link, now);
  }

  const events = db
    .select({ title: event.title, startDate: event.startDate })
    .from(notificationEvent)
    .innerJoin(event, eq(event.id, notificationEvent.eventId))
    .where(
      and(
        eq(notificationEvent.notificationId, row.id),
        eq(event.status, "live"),
        gte(sql`coalesce(${event.endDate}, ${event.startDate})`, nowIso),
      ),
    )
    .orderBy(asc(event.startDate))
    .all();
  if (events.length === 0) return null;
  return newEventsMail(row.placeName, events, link);
}

export interface MailSweepResult {
  sent: number;
  refused: number;
  unlinked: number;
  skipped: number;
  deferred: boolean;
}

export async function runMailSweep(
  db: DB,
  send: SendNotification,
  now: Date,
  log: MailLog,
  base: string,
): Promise<MailSweepResult> {
  const result: MailSweepResult = { sent: 0, refused: 0, unlinked: 0, skipped: 0, deferred: false };
  const rows: Row[] = db
    .select({
      id: notification.id,
      subject: notification.subject,
      kind: notification.kind,
      eventId: notification.eventId,
      placeId: notification.placeId,
      placeName: place.name,
      placeRetiredAt: place.retiredAt,
    })
    .from(notification)
    .leftJoin(place, eq(place.id, notification.placeId))
    .where(isNull(notification.emailedAt))
    .orderBy(asc(notification.createdAt), asc(notification.id))
    .limit(MAIL_BATCH)
    .all();

  const mark = (id: string) =>
    db.update(notification).set({ emailedAt: now.toISOString() }).where(eq(notification.id, id)).run();

  for (const row of rows) {
    const mail = compose(db, row, now, base);
    if (!mail) {
      mark(row.id);
      result.skipped++;
      continue;
    }
    let answer: Awaited<ReturnType<SendNotification>>;
    try {
      answer = await send(row.subject, mail);
    } catch (err) {
      if (err instanceof WardUnavailableError) {
        log.error({ err }, "notification mail: Ward cannot be asked; unsent rows wait for the next sweep");
        result.deferred = true;
        return result;
      }
      throw err;
    }
    mark(row.id);
    if (answer.sent) result.sent++;
    else if (answer.reason === "not_linked") result.unlinked++;
    else result.refused++;
  }
  return result;
}

export interface MailSweeper {
  kick(): void;
  idle(): Promise<void>;
}

export function createMailSweeper(
  db: DB,
  send: SendNotification,
  log: MailLog,
  base: string,
  clock: () => Date = () => new Date(),
): MailSweeper {
  let running: Promise<void> | null = null;
  let again = false;

  const loop = async () => {
    do {
      again = false;
      try {
        const r = await runMailSweep(db, send, clock(), log, base);
        if (r.sent || r.refused || r.unlinked || r.skipped) {
          log.info(
            `notification mail: ${r.sent} sent, ${r.refused} refused by Ward, ${r.unlinked} to users without Ward, ${r.skipped} out of date`,
          );
        }
      } catch (err) {
        log.error({ err }, "notification mail sweep failed");
      }
    } while (again);
  };

  return {
    kick() {
      if (running) {
        again = true;
        return;
      }
      running = new Promise<void>((resolve) => setImmediate(resolve)).then(loop).finally(() => {
        running = null;
      });
    },
    idle: () => running ?? Promise.resolve(),
  };
}
