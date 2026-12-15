import { format, isValid, parse } from "date-fns";

/**
 * Calendar-day helpers. The API sends days as `yyyy-mm-dd` strings; these read
 * and write them as LOCAL dates, so a day never shifts across a timezone
 * (`new Date("2026-03-03")` is UTC midnight — Mar 2 in Mexico).
 */

const DAY_FORMAT = "yyyy-MM-dd";

/** `yyyy-mm-dd` → local Date at midnight, or null if it isn't a real day. */
export const parseDay = (day: string): Date | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const date = parse(day, DAY_FORMAT, new Date());
  return isValid(date) ? date : null;
};

/** Local Date → `yyyy-mm-dd` (the local day, not the UTC one). */
export const toDay = (date: Date): string => format(date, DAY_FORMAT);

/** Today as `yyyy-mm-dd`. */
export const today = (): string => toDay(new Date());

/** First day of a month (`month` 0-based) as `yyyy-mm-dd`. */
export const firstDayOfMonth = (year: number, month: number): string =>
  toDay(new Date(year, month, 1));

/**
 * The day part of an API date — a `yyyy-mm-dd` day or a full timestamp
 * (`2026-05-10T00:00:00.000Z`). Timestamps keep their written day, so a
 * UTC-midnight date isn't pulled back to the previous local day.
 */
export const dayOf = (value: string): string => value.slice(0, 10);

/** "Mar 3, 2026". Unparseable input is returned as is. */
export const formatDay = (day: string): string => {
  const date = parseDay(dayOf(day));
  return date ? format(date, "MMM d, yyyy") : day;
};

/** "Mar 3" — for lists where the year is already on screen. */
export const formatShortDay = (day: string): string => {
  const date = parseDay(dayOf(day));
  return date ? format(date, "MMM d") : day;
};
