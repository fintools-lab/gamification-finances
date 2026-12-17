import { addDays, addMonths, endOfMonth, format, startOfMonth, startOfWeek } from "date-fns";

import { parseDay, toDay } from "@/lib/dates";

/** A calendar month; `month` is 0-based like budgets. */
export interface CalendarMonth {
  year: number;
  month: number;
}

export interface GridDay {
  /** `yyyy-mm-dd` */
  day: string;
  /** Day of the month, 1–31. */
  date: number;
  /** False for the leading/trailing days of the neighbouring months. */
  inMonth: boolean;
  isToday: boolean;
}

/** Weeks start on Sunday, like the date picker. */
const WEEK_STARTS_ON = 0;

/** "Sun" … "Sat" in grid order. */
export const WEEKDAY_LABELS = Array.from({ length: 7 }, (_, i) =>
  format(addDays(startOfWeek(new Date(2026, 0, 4), { weekStartsOn: WEEK_STARTS_ON }), i), "EEE"),
);

export const monthOf = (date: Date): CalendarMonth => ({
  year: date.getFullYear(),
  month: date.getMonth(),
});

/** The month `delta` months away (negative = earlier). */
export const shiftMonth = ({ year, month }: CalendarMonth, delta: number): CalendarMonth =>
  monthOf(addMonths(new Date(year, month, 1), delta));

export const isSameMonth = (a: CalendarMonth, b: CalendarMonth) =>
  a.year === b.year && a.month === b.month;

/** Whether a `yyyy-mm-dd` day falls in the month. */
export const dayInMonth = (day: string, { year, month }: CalendarMonth) => {
  const date = parseDay(day);
  return date !== null && date.getFullYear() === year && date.getMonth() === month;
};

/** "December 2026". */
export const monthLabel = ({ year, month }: CalendarMonth) =>
  format(new Date(year, month, 1), "MMMM yyyy");

/** `yyyy-mm` — the month in the URL. */
export const toMonthParam = ({ year, month }: CalendarMonth) =>
  format(new Date(year, month, 1), "yyyy-MM");

/** `yyyy-mm` → month, or null when it isn't one. */
export const parseMonthParam = (value: string | null): CalendarMonth | null => {
  const match = value?.match(/^(\d{4})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  return month >= 0 && month <= 11 ? { year, month } : null;
};

/** First and last day of the month as `yyyy-mm-dd`. */
export const monthBounds = ({ year, month }: CalendarMonth) => {
  const first = new Date(year, month, 1);
  return { first: toDay(startOfMonth(first)), last: toDay(endOfMonth(first)) };
};

/**
 * The month as full weeks (Sunday first): 4–6 rows of 7 days, padded with
 * the neighbouring months' days so every row is complete.
 */
export const monthGrid = (cal: CalendarMonth, today: Date = new Date()): GridDay[][] => {
  const first = new Date(cal.year, cal.month, 1);
  const last = endOfMonth(first);
  const todayDay = toDay(today);
  const weeks: GridDay[][] = [];
  let cursor = startOfWeek(first, { weekStartsOn: WEEK_STARTS_ON });
  while (cursor <= last) {
    const week: GridDay[] = [];
    for (let i = 0; i < 7; i++) {
      const day = toDay(cursor);
      week.push({
        day,
        date: cursor.getDate(),
        inMonth: cursor.getMonth() === cal.month,
        isToday: day === todayDay,
      });
      cursor = addDays(cursor, 1);
    }
    weeks.push(week);
  }
  return weeks;
};
