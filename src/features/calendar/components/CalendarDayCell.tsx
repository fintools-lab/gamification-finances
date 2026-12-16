import { format } from "date-fns";
import { CalendarClock, Receipt } from "lucide-react";

import { Money } from "@/components/ui";
import { BUDGET_CURRENCY } from "@/features/budget";
import { type CalendarItem, netOf } from "@/features/calendar/model/calendar-items";
import type { GridDay } from "@/features/calendar/model/month-grid";
import { parseDay } from "@/lib/dates";
import { cn } from "@/lib/utils";

/** Items listed in a cell before "+N more". */
const MAX_SHOWN = 3;

export interface CalendarDayCellProps {
  day: GridDay;
  items: CalendarItem[];
  selected: boolean;
  onSelect: () => void;
}

// TODO(i18n)
/**
 * One day of the month grid: its first items (titles only — amounts are in the
 * day panel) and the day's net. Selects the day.
 */
export const CalendarDayCell = ({ day, items, selected, onSelect }: CalendarDayCellProps) => {
  const date = parseDay(day.day);
  const rest = items.length - MAX_SHOWN;
  const count = items.length === 1 ? "1 item" : `${items.length} items`;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-current={day.isToday ? "date" : undefined}
      aria-label={`${date ? format(date, "EEEE, MMMM d") : day.day}${items.length ? `, ${count}` : ""}`}
      className={cn(
        "flex min-h-28 w-full flex-col gap-1 bg-card p-1.5 text-left transition-colors duration-fast ease-standard hover:bg-muted/50 focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        !day.inMonth && "bg-muted/30 text-muted-foreground",
        selected && "bg-primary/5 ring-2 ring-inset ring-primary",
      )}
    >
      <span
        className={cn(
          "flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium tabular-nums",
          day.isToday && "bg-primary text-primary-foreground",
        )}
      >
        {day.date}
      </span>
      <ul className="w-full min-w-0 space-y-0.5">
        {items.slice(0, MAX_SHOWN).map((item) => (
          <li
            key={item.id}
            className={cn(
              "flex items-center gap-1 rounded-sm border px-1 py-0.5 text-xs text-muted-foreground",
              item.kind === "expected"
                ? "border-dashed border-border"
                : "border-transparent bg-muted",
            )}
          >
            {item.kind === "expected" ? (
              <CalendarClock className="h-3 w-3 shrink-0" aria-hidden="true" />
            ) : (
              <Receipt className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">{item.title}</span>
          </li>
        ))}
        {rest > 0 && <li className="px-1 text-xs text-muted-foreground">+{rest} more</li>}
      </ul>
      {items.length > 0 && (
        <span className="mt-auto self-end">
          <span className="sr-only">Net </span>
          <Money
            value={netOf(items)}
            currency={BUDGET_CURRENCY}
            tone="auto"
            signed
            size="sm"
            className="text-xs font-semibold"
          />
        </span>
      )}
    </button>
  );
};
