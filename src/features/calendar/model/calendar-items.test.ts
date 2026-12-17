import { describe, expect, it } from "vitest";

import type { PlannedEvent } from "@/api/generated/models";
import {
  calendarTotals,
  fromOccurrence,
  fromTransaction,
  groupByDay,
  netOf,
} from "@/features/calendar/model/calendar-items";
import type { Transaction } from "@/types/api";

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

const tx = (overrides: Partial<Transaction> = {}): Transaction =>
  ({
    id: "t1",
    date: "2026-12-20T00:00:00.000Z",
    amount: 500,
    vendor: "Oxxo",
    type: "expense",
    ...overrides,
  }) as Transaction;

describe("calendar items", () => {
  it("signs amounts: income +, expense −", () => {
    expect(fromOccurrence({ event: event(), day: "2026-12-20", month: 11 }).amount).toBe(15000);
    expect(fromTransaction(tx()).amount).toBe(-500);
    expect(fromTransaction(tx({ type: "income", amount: 30000 })).amount).toBe(30000);
  });

  it("keeps a transaction's written day (UTC midnight doesn't slip a day)", () => {
    expect(fromTransaction(tx({ date: "2026-12-01T00:00:00.000Z" })).day).toBe("2026-12-01");
  });

  it("groups by day, expected items first", () => {
    const items = [
      fromTransaction(tx()),
      fromOccurrence({ event: event(), day: "2026-12-20", month: 11 }),
      fromTransaction(tx({ id: "t2", date: "2026-12-21" })),
    ];
    const byDay = groupByDay(items);
    expect(byDay.get("2026-12-20")?.map((i) => i.kind)).toEqual(["expected", "actual"]);
    expect(byDay.get("2026-12-21")).toHaveLength(1);
    expect(netOf(byDay.get("2026-12-20") ?? [])).toBe(14500);
  });

  it("totals money in and out per kind", () => {
    const items = [
      fromOccurrence({ event: event(), day: "2026-12-20", month: 11 }),
      fromOccurrence({
        event: event({ id: "e2", type: "expense", amount: 1500 }),
        day: "2026-12-03",
        month: 11,
      }),
      fromTransaction(tx()),
      fromTransaction(tx({ id: "t2", type: "income", amount: 30000 })),
    ];
    expect(calendarTotals(items)).toEqual({
      expectedIn: 15000,
      expectedOut: 1500,
      actualIn: 30000,
      actualOut: 500,
    });
  });
});
