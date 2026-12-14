import { describe, expect, it } from "vitest";

import type { PlannedEvent } from "@/api/generated/models";
import {
  eventTotals,
  occurrencesInYear,
  shortDay,
  signedAmount,
} from "@/features/budget/planned-events/model/occurrences";

const event = (overrides: Partial<PlannedEvent> = {}): PlannedEvent => ({
  id: "e1",
  title: "Aguinaldo",
  type: "income",
  amount: 15000,
  date: "2026-12-20",
  repeat: "none",
  note: null,
  createdAt: "",
  updatedAt: "",
  ...overrides,
});

describe("occurrencesInYear", () => {
  it("shows a one-time event only in its own year", () => {
    const e = event();
    expect(occurrencesInYear([e], 2026).map((o) => o.day)).toEqual(["2026-12-20"]);
    expect(occurrencesInYear([e], 2027)).toEqual([]);
    expect(occurrencesInYear([e], 2025)).toEqual([]);
  });

  it("repeats a yearly event from its start year on, never before", () => {
    const bday = event({ title: "Mom", type: "expense", date: "2025-03-03", repeat: "yearly" });
    expect(occurrencesInYear([bday], 2024)).toEqual([]);
    expect(occurrencesInYear([bday], 2025)[0]).toMatchObject({ day: "2025-03-03", month: 2 });
    expect(occurrencesInYear([bday], 2031)[0]).toMatchObject({ day: "2031-03-03", month: 2 });
  });

  it("moves a Feb 29 yearly event to Feb 28 in non-leap years", () => {
    const leap = event({ date: "2028-02-29", repeat: "yearly" });
    expect(occurrencesInYear([leap], 2029)[0].day).toBe("2029-02-28");
    expect(occurrencesInYear([leap], 2032)[0].day).toBe("2032-02-29");
  });

  it("sorts by day, then title", () => {
    const list = occurrencesInYear(
      [
        event({ id: "a", title: "Zeta", date: "2026-05-01" }),
        event({ id: "b", title: "Alpha", date: "2026-05-01" }),
        event({ id: "c", title: "Early", date: "2026-01-15" }),
      ],
      2026,
    );
    expect(list.map((o) => o.event.title)).toEqual(["Early", "Alpha", "Zeta"]);
  });
});

describe("totals and formatting", () => {
  it("adds income and expenses separately", () => {
    const occ = occurrencesInYear(
      [event({ amount: 100 }), event({ id: "x", type: "expense", amount: 40 })],
      2026,
    );
    expect(eventTotals(occ)).toEqual({ income: 100, expense: 40 });
  });

  it("signs expenses negative", () => {
    expect(signedAmount(event({ type: "expense", amount: 40 }))).toBe(-40);
    expect(signedAmount(event({ amount: 40 }))).toBe(40);
  });

  it("formats a calendar day without shifting it by timezone", () => {
    expect(shortDay("2026-03-03", "en-US")).toBe("Mar 3");
    expect(shortDay("2026-01-01", "en-US")).toBe("Jan 1");
  });
});
