import { describe, expect, it } from "vitest";
import { groupFor } from "./dates";

const noon = (day: string) => {
  const summer = day >= "2026-03-29" && day < "2026-10-25";
  return `${day}T12:00:00${summer ? "+03:00" : "+02:00"}`;
};

const cases: [string, string, string][] = [
  ["2026-03-28T23:30:00+02:00", "2026-03-28", "2026-03-29"],
  ["2026-03-29T00:30:00+02:00", "2026-03-29", "2026-03-30"],
  ["2026-03-29T23:30:00+03:00", "2026-03-29", "2026-03-30"],
  ["2026-03-30T00:30:00+03:00", "2026-03-30", "2026-03-31"],
  ["2026-10-24T23:30:00+03:00", "2026-10-24", "2026-10-25"],
  ["2026-10-25T00:30:00+03:00", "2026-10-25", "2026-10-26"],
  ["2026-10-25T23:30:00+02:00", "2026-10-25", "2026-10-26"],
  ["2026-10-26T00:30:00+02:00", "2026-10-26", "2026-10-27"],
];

describe("groupFor across the DST switches", () => {
  it.each(cases)("at %s, tomorrow is %s's next day", (nowIso, today, tomorrow) => {
    const now = new Date(nowIso);
    expect(groupFor(noon(today), null, now)).toBe("today");
    expect(groupFor(noon(tomorrow), null, now)).toBe("tomorrow");
  });

  it("names this weekend by date when the switch falls inside it", () => {
    const now = new Date("2026-03-25T23:30:00+02:00");
    expect(groupFor(noon("2026-03-28"), null, now)).toBe("weekend");
    expect(groupFor(noon("2026-03-29"), null, now)).toBe("weekend");
    expect(groupFor(noon("2026-03-30"), null, now)).toBe("later");
  });

  it("on a Sunday, the weekend is that Saturday and Sunday", () => {
    const now = new Date("2026-10-25T23:30:00+02:00");
    expect(groupFor(noon("2026-10-26"), null, now)).toBe("tomorrow");
    expect(groupFor(noon("2026-10-31"), null, now)).toBe("later");
  });

  it("a Friday's tomorrow wins over the weekend", () => {
    const now = new Date("2026-10-23T20:00:00+03:00");
    expect(groupFor(noon("2026-10-24"), null, now)).toBe("tomorrow");
    expect(groupFor(noon("2026-10-25"), null, now)).toBe("weekend");
  });
});
