import { occurrencesInYear, usePlannedEvents } from "@/features/budget";
import {
  type CalendarItem,
  calendarTotals,
  fromOccurrence,
  fromTransaction,
  groupByDay,
} from "@/features/calendar/model/calendar-items";
import { type CalendarMonth, dayInMonth, monthBounds } from "@/features/calendar/model/month-grid";
import { useTransactionsInRange } from "@/features/transactions";

/**
 * Everything on the calendar for one month: expected items (planned events,
 * yearly ones expanded into this year) and actual transactions, by day.
 * The two sources load and fail independently.
 */
export const useCalendarMonth = (cal: CalendarMonth) => {
  const { first, last } = monthBounds(cal);
  const events = usePlannedEvents();
  const transactions = useTransactionsInRange(first, last);

  const expected: CalendarItem[] = occurrencesInYear(events.data ?? [], cal.year)
    .filter((o) => o.month === cal.month)
    .map(fromOccurrence);
  const actual: CalendarItem[] = (transactions.data ?? [])
    .map(fromTransaction)
    .filter((i) => dayInMonth(i.day, cal));
  const items = [...expected, ...actual];

  return {
    byDay: groupByDay(items),
    totals: calendarTotals(items),
    events,
    transactions,
  };
};
