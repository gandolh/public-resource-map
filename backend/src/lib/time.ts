import type { EventLens } from "@public-resource-map/shared";

export const APP_TZ = "Europe/Bucharest";

const PARTS = new Intl.DateTimeFormat("en-US", {
  timeZone: APP_TZ,
  hour12: false,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  weekday: "short",
});

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number;
}

export function zonedParts(instant: Date): ZonedParts {
  const map: Record<string, string> = {};
  for (const part of PARTS.formatToParts(instant)) map[part.type] = part.value;
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour) % 24,
    minute: Number(map.minute),
    second: Number(map.second),
    weekday: WEEKDAY_INDEX[map.weekday ?? "Sun"] ?? 0,
  };
}

function offsetMs(instant: Date): number {
  const p = zonedParts(instant);
  const asIfUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asIfUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

export function zonedTimeToInstant(year: number, month: number, day: number, hour = 0, minute = 0, second = 0): Date {
  const naive = Date.UTC(year, month - 1, day, hour, minute, second);
  const firstGuess = new Date(naive - offsetMs(new Date(naive)));
  return new Date(naive - offsetMs(firstGuess));
}

export interface LensWindow {
  from: string;
  to: string;
}

export const HORIZON_DAYS = 90;

export function lensWindow(lens: EventLens, now: Date = new Date()): LensWindow {
  const p = zonedParts(now);
  const nowIso = now.toISOString();

  if (lens === "today") {
    const endOfToday = zonedTimeToInstant(p.year, p.month, p.day, 23, 59, 59);
    return { from: nowIso, to: endOfToday.toISOString() };
  }

  if (lens === "weekend") {
    const untilSaturday = (6 - p.weekday + 7) % 7;
    const startOffset = p.weekday === 0 ? -1 : untilSaturday;
    const saturday = zonedTimeToInstant(p.year, p.month, p.day + startOffset, 0, 0, 0);
    const sunday = zonedTimeToInstant(p.year, p.month, p.day + startOffset + 1, 23, 59, 59);
    const from = saturday.getTime() > now.getTime() ? saturday.toISOString() : nowIso;
    return { from, to: sunday.toISOString() };
  }

  const horizon = new Date(now.getTime() + HORIZON_DAYS * 86_400_000);
  return { from: nowIso, to: horizon.toISOString() };
}
