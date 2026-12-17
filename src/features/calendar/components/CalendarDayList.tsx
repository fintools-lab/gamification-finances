import { CalendarItemRow } from "@/features/calendar/components/CalendarItemRow";
import type { CalendarItem } from "@/features/calendar/model/calendar-items";

export interface CalendarDayListProps {
  items: CalendarItem[];
  label: string;
  // eslint-disable-next-line no-unused-vars
  onOpen: (item: CalendarItem) => void;
}

/** A day's items as editable rows — shared by the day panel and the agenda. */
export const CalendarDayList = ({ items, label, onOpen }: CalendarDayListProps) => (
  <ul aria-label={label} className="space-y-2">
    {items.map((item) => (
      <li key={item.id}>
        <CalendarItemRow item={item} onOpen={() => onOpen(item)} />
      </li>
    ))}
  </ul>
);
