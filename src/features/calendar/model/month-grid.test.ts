import { describe, expect, it } from "vitest";

import {
  dayInMonth,
  monthBounds,
  monthGrid,
  monthLabel,
  parseMonthParam,
  shiftMonth,
  toMonthParam,
  WEEKDAY_LABELS,
} from "@/features/calendar/model/month-grid";

describe("monthGrid", () => {
  it("pads December 2026 to full Sunday-first weeks", () => {
    // Dec 1, 2026 is a Tuesday; Dec 31 is a Thursday.
    const weeks = monthGrid({ year: 2026, month: 11 }, new Date(2026, 11, 15));
    expect(weeks).toHaveLength(5);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks[0].map((d) => d.day)).toEqual([
      "2026-11-29",
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
    ]);
    expect(weeks[0][1].inMonth).toBe(false);
    expect(weeks[0][2]).toMatchObject({ date: 1, inMonth: true });
    expect(weeks[4][6]).toMatchObject({ day: "2027-01-02", inMonth: false });
  });

  it("marks only today", () => {
    const today = monthGrid({ year: 2026, month: 11 }, new Date(2026, 11, 15))
      .flat()
      .filter((d) => d.isToday);
    expect(today.map((d) => d.day)).toEqual(["2026-12-15"]);
  });

  it("needs only 4 rows for a February that starts on Sunday", () => {
    expect(monthGrid({ year: 2026, month: 1 })).toHaveLength(4);
  });

  it("needs 6 rows when a long month starts late in the week", () => {
    // Aug 1, 2026 is a Saturday.
    expect(monthGrid({ year: 2026, month: 7 })).toHaveLength(6);
  });

  it("starts the week on Sunday", () => {
    expect(WEEKDAY_LABELS).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
  });
});

describe("month helpers", () => {
  it("shifts across year boundaries", () => {
    expect(shiftMonth({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth({ year: 2026, month: 0 }, -1)).toEqual({ year: 2025, month: 11 });
  });

  it("gives the first and last day, leap years included", () => {
    expect(monthBounds({ year: 2028, month: 1 })).toEqual({
      first: "2028-02-01",
      last: "2028-02-29",
    });
    expect(monthBounds({ year: 2026, month: 11 }).last).toBe("2026-12-31");
  });

  it("round-trips the URL param and rejects bad ones", () => {
    expect(toMonthParam({ year: 2026, month: 2 })).toBe("2026-03");
    expect(parseMonthParam("2026-03")).toEqual({ year: 2026, month: 2 });
    expect(parseMonthParam("2026-13")).toBeNull();
    expect(parseMonthParam("2026-3")).toBeNull();
    expect(parseMonthParam(null)).toBeNull();
  });

  it("knows which days are in the month", () => {
    const dec = { year: 2026, month: 11 };
    expect(dayInMonth("2026-12-31", dec)).toBe(true);
    expect(dayInMonth("2027-01-01", dec)).toBe(false);
    expect(dayInMonth("nope", dec)).toBe(false);
  });

  it("labels the month", () => {
    expect(monthLabel({ year: 2026, month: 11 })).toBe("December 2026");
  });
});
