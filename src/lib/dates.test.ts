import { afterEach, describe, expect, it, vi } from "vitest";

import {
  dayOf,
  firstDayOfMonth,
  formatDay,
  formatShortDay,
  parseDay,
  toDay,
  today,
} from "@/lib/dates";

describe("dates", () => {
  afterEach(() => vi.useRealTimers());

  it("parses a yyyy-mm-dd day as local midnight and rejects non-days", () => {
    expect(parseDay("2026-03-03")).toEqual(new Date(2026, 2, 3));
    expect(parseDay("2026-02-30")).toBeNull();
    expect(parseDay("2026-3-3")).toBeNull();
    expect(parseDay("")).toBeNull();
  });

  it("writes the local day, even late in the evening", () => {
    expect(toDay(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31");
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 4, 15, 22, 30));
    expect(today()).toBe("2026-05-15");
  });

  it("builds a month's first day from a 0-based month", () => {
    expect(firstDayOfMonth(2026, 0)).toBe("2026-01-01");
    expect(firstDayOfMonth(2026, 11)).toBe("2026-12-01");
  });

  it("keeps a timestamp's written day", () => {
    expect(dayOf("2026-05-10T00:00:00.000Z")).toBe("2026-05-10");
    expect(dayOf("2026-05-10")).toBe("2026-05-10");
  });

  it("formats days without a timezone shift", () => {
    expect(formatDay("2026-03-03")).toBe("Mar 3, 2026");
    expect(formatDay("2026-05-10T00:00:00.000Z")).toBe("May 10, 2026");
    expect(formatShortDay("2026-12-01")).toBe("Dec 1");
    expect(formatDay("not a day")).toBe("not a day");
  });
});
