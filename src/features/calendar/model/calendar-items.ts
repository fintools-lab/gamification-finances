import type { PlannedEvent } from "@/api/generated/models";
import { type EventOccurrence, signedAmount } from "@/features/budget";
import { dayOf } from "@/lib/dates";
import type { Transaction } from "@/types/api";

/** Something on a calendar day: money expected (planned event) or money that moved. */
export type CalendarItem =
  | {
      kind: "expected";
      id: string;
      day: string;
      title: string;
      amount: number;
      event: PlannedEvent;
    }
  | {
      kind: "actual";
      id: string;
      day: string;
      title: string;
      amount: number;
      transaction: Transaction;
    };

/** Signed amount of a transaction: income positive, expense negative. */
const signedTransaction = (tx: Transaction) => (tx.type === "income" ? tx.amount : -tx.amount);

export const fromOccurrence = ({ event, day }: EventOccurrence): CalendarItem => ({
  kind: "expected",
  id: `event-${event.id}-${day}`,
  day,
  title: event.title,
  amount: signedAmount(event),
  event,
});

export const fromTransaction = (tx: Transaction): CalendarItem => ({
  kind: "actual",
  id: `tx-${tx.id}`,
  day: dayOf(tx.date),
  title: tx.vendor,
  amount: signedTransaction(tx),
  transaction: tx,
});

/**
 * Items grouped by `yyyy-mm-dd` day. Within a day, expected items come first,
 * then actual ones; each group keeps its input order.
 */
export const groupByDay = (items: CalendarItem[]): Map<string, CalendarItem[]> => {
  const byDay = new Map<string, CalendarItem[]>();
  const ordered = [
    ...items.filter((i) => i.kind === "expected"),
    ...items.filter((i) => i.kind === "actual"),
  ];
  for (const item of ordered) {
    const list = byDay.get(item.day);
    if (list) list.push(item);
    else byDay.set(item.day, [item]);
  }
  return byDay;
};

/** Net of a set of items (income − expenses), expected and actual together. */
export const netOf = (items: CalendarItem[]) => items.reduce((sum, i) => sum + i.amount, 0);

export interface CalendarTotals {
  expectedIn: number;
  expectedOut: number;
  actualIn: number;
  actualOut: number;
}

/** Money in/out per kind; "out" amounts are positive. */
export const calendarTotals = (items: CalendarItem[]): CalendarTotals =>
  items.reduce(
    (t, { kind, amount }) => {
      const key =
        kind === "expected"
          ? amount >= 0
            ? "expectedIn"
            : "expectedOut"
          : amount >= 0
            ? "actualIn"
            : "actualOut";
      return { ...t, [key]: t[key] + Math.abs(amount) };
    },
    { expectedIn: 0, expectedOut: 0, actualIn: 0, actualOut: 0 },
  );
