import type { CreatePlannedEventRequest, PlannedEvent } from "@/api/generated/models";
import { firstDayOfMonth, toDay } from "@/lib/dates";

export interface PlannedEventFormValues {
  title: string;
  type: "income" | "expense";
  amount: number | null;
  /** yyyy-mm-dd */
  date: string;
  yearly: boolean;
  note: string;
}

/** Today if it's in `year`, else Jan 1 of `year` — new events land in the year on screen. */
export const defaultEventDay = (year: number, today: Date = new Date()) =>
  today.getFullYear() === year ? toDay(today) : firstDayOfMonth(year, 0);

/** `defaultDate` (`yyyy-mm-dd`) overrides where a new event lands. */
export const toFormValues = (
  event: PlannedEvent | null,
  year: number,
  defaultDate?: string,
): PlannedEventFormValues =>
  event
    ? {
        title: event.title,
        type: event.type,
        amount: event.amount,
        date: event.date,
        yearly: event.repeat === "yearly",
        note: event.note ?? "",
      }
    : {
        title: "",
        type: "expense",
        amount: null,
        date: defaultDate ?? defaultEventDay(year),
        yearly: false,
        note: "",
      };

/** Form → request body. An empty note is sent as null so editing can clear it. */
export const toEventRequest = (v: PlannedEventFormValues): CreatePlannedEventRequest => ({
  title: v.title.trim(),
  type: v.type,
  amount: v.amount ?? 0,
  date: v.date,
  repeat: v.yearly ? "yearly" : "none",
  note: v.note.trim() === "" ? null : v.note.trim(),
});
