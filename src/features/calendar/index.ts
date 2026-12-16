/**
 * Calendar feature — public API. Import from "@/features/calendar" only.
 * The owner's timeline on a month calendar: planned events (budget) and
 * transactions, composed from those features' barrels.
 */
export { CalendarView, type CalendarViewProps } from "./components/CalendarView";
export { type CalendarMonth, monthOf, parseMonthParam, toMonthParam } from "./model/month-grid";
