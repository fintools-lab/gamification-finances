import { addYears } from "date-fns";

import type { PlannedEvent } from "@/api/generated/models";
import { parseDay, toDay } from "@/lib/dates";

/** One appearance of a planned event in a given year. */
export interface EventOccurrence {
  event: PlannedEvent;
  /** `yyyy-mm-dd` in the shown year. */
  day: string;
  /** 0-based month. */
  month: number;
}

/**
 * Where each event falls in `year`, earliest first.
 * - `none`: only in its own year.
 * - `yearly`: same month/day every year from its start year on; Feb 29
 *   falls on Feb 28 in non-leap years.
 */
export const occurrencesInYear = (events: PlannedEvent[], year: number): EventOccurrence[] =>
  events
    .flatMap((event): EventOccurrence[] => {
      const start = parseDay(event.date);
      if (!start) return [];
      const startYear = start.getFullYear();
      const recurs = event.repeat === "yearly" && year > startYear;
      if (year !== startYear && !recurs) return [];
      // addYears keeps the month and clamps Feb 29 to Feb 28.
      const shown = addYears(start, year - startYear);
      return [{ event, day: toDay(shown), month: shown.getMonth() }];
    })
    .sort((a, b) => a.day.localeCompare(b.day) || a.event.title.localeCompare(b.event.title));

export interface EventTotals {
  income: number;
  expense: number;
}

/** Expected income and expenses across some occurrences. */
export const eventTotals = (occurrences: EventOccurrence[]): EventTotals =>
  occurrences.reduce(
    (t, { event }) =>
      event.type === "income"
        ? { ...t, income: t.income + event.amount }
        : { ...t, expense: t.expense + event.amount },
    { income: 0, expense: 0 },
  );

/** Signed amount: income positive, expense negative. */
export const signedAmount = (event: PlannedEvent) =>
  event.type === "income" ? event.amount : -event.amount;
