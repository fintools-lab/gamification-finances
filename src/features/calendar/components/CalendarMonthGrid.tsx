import { CalendarDayCell } from "@/features/calendar/components/CalendarDayCell";
import type { CalendarItem } from "@/features/calendar/model/calendar-items";
import {
  type CalendarMonth,
  monthGrid,
  monthLabel,
  WEEKDAY_LABELS,
} from "@/features/calendar/model/month-grid";

const NO_ITEMS: CalendarItem[] = [];

export interface CalendarMonthGridProps {
  month: CalendarMonth;
  byDay: Map<string, CalendarItem[]>;
  selectedDay: string;
  // eslint-disable-next-line no-unused-vars
  onSelectDay: (day: string) => void;
}

// TODO(i18n)
/** The month as a 7-column grid of days (Sunday first). Tablet and up. */
export const CalendarMonthGrid = ({
  month,
  byDay,
  selectedDay,
  onSelectDay,
}: CalendarMonthGridProps) => (
  <div role="group" aria-label={`${monthLabel(month)} calendar`}>
    <div className="grid grid-cols-7 pb-1" aria-hidden="true">
      {WEEKDAY_LABELS.map((label) => (
        <span key={label} className="px-1.5 text-xs font-medium text-muted-foreground">
          {label}
        </span>
      ))}
    </div>
    {/* 1px gaps over a border-colored background draw the grid lines. */}
    <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-border bg-border">
      {monthGrid(month)
        .flat()
        .map((day) => (
          <CalendarDayCell
            key={day.day}
            day={day}
            items={byDay.get(day.day) ?? NO_ITEMS}
            selected={day.day === selectedDay}
            onSelect={() => onSelectDay(day.day)}
          />
        ))}
    </div>
  </div>
);
