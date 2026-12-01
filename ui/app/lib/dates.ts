import { APP_TZ } from "./i18n";

export type DayGroup = "today" | "tomorrow" | "weekend" | "later";

const dayKeyFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function dayKey(date: Date): string {
  return dayKeyFmt.format(date);
}

function dayKeyAfter(date: Date, days: number): string {
  const [y, m, d] = dayKey(date).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

function weekday(date: Date): number {
  const [y, m, d] = dayKey(date).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function isRunning(startIso: string, endIso: string | null | undefined, now: Date = new Date()): boolean {
  if (!endIso) return false;
  const t = now.getTime();
  return new Date(startIso).getTime() <= t && t <= new Date(endIso).getTime();
}

export function groupFor(startIso: string, endIso: string | null | undefined, now: Date = new Date()): DayGroup {
  if (isRunning(startIso, endIso, now)) return "today";
  const start = new Date(startIso);
  const key = dayKey(start);

  if (key === dayKey(now)) return "today";
  if (key === dayKeyAfter(now, 1)) return "tomorrow";

  const today = weekday(now);
  const untilSaturday = (6 - today + 7) % 7;
  const saturdayKey = dayKeyAfter(now, today === 0 ? -1 : untilSaturday);
  const sundayKey = dayKeyAfter(now, today === 0 ? 0 : untilSaturday + 1);

  if (key === saturdayKey || key === sundayKey) return "weekend";
  return "later";
}

const ORDER: DayGroup[] = ["today", "tomorrow", "weekend", "later"];

export interface GroupedEvents<T> {
  group: DayGroup;
  items: T[];
}

export function groupByDay<T>(
  items: T[],
  spanOf: (item: T) => { start: string; end: string | null | undefined },
  now: Date = new Date(),
): GroupedEvents<T>[] {
  const buckets = new Map<DayGroup, T[]>();
  for (const item of items) {
    const { start, end } = spanOf(item);
    const group = groupFor(start, end, now);
    const list = buckets.get(group);
    if (list) list.push(item);
    else buckets.set(group, [item]);
  }
  return ORDER.flatMap((group) => {
    const items = buckets.get(group);
    return items ? [{ group, items }] : [];
  });
}
