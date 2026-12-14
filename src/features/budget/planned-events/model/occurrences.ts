import type { PlannedEvent } from "@/api/generated/models";

/** One appearance of a planned event in a given year. */
export interface EventOccurrence {
  event: PlannedEvent;
  /** `yyyy-mm-dd` in the shown year. */
  day: string;
  /** 0-based month. */
  month: number;
}

const isLeapYear = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Where each event falls in `year`, earliest first.
 * - `none`: only in its own year.
 * - `yearly`: same month/day every year from its start year on; Feb 29
 *   falls on Feb 28 in non-leap years.
 */
export const occurrencesInYear = (events: PlannedEvent[], year: number): EventOccurrence[] =>
  events
    .flatMap((event): EventOccurrence[] => {
      const [startYear, month, day] = event.date.split("-").map(Number);
      const recurs = event.repeat === "yearly" && year > startYear;
      if (year !== startYear && !recurs) return [];
      const shownDay = month === 2 && day === 29 && !isLeapYear(year) ? 28 : day;
      return [{ event, day: `${year}-${pad(month)}-${pad(shownDay)}`, month: month - 1 }];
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

/** "Mar 3" for a `yyyy-mm-dd` day, read as a calendar day (no timezone shift). */
export const shortDay = (day: string, locale?: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
};
