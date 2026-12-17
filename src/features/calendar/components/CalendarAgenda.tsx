import { CalendarDays, CalendarPlus } from "lucide-react";

import { Button, EmptyState, Money } from "@/components/ui";
import { BUDGET_CURRENCY } from "@/features/budget";
import { CalendarDayList } from "@/features/calendar/components/CalendarDayList";
import { type CalendarItem, netOf } from "@/features/calendar/model/calendar-items";
import { type CalendarMonth, monthLabel } from "@/features/calendar/model/month-grid";
import { formatDay, today } from "@/lib/dates";
import { cn } from "@/lib/utils";

export interface CalendarAgendaProps {
  month: CalendarMonth;
  byDay: Map<string, CalendarItem[]>;
  // eslint-disable-next-line no-unused-vars
  onOpen: (item: CalendarItem) => void;
  // eslint-disable-next-line no-unused-vars
  onAddEvent: (day: string) => void;
}

// TODO(i18n)
/** Phones: the month as a list of the days that have something, earliest first. */
export const CalendarAgenda = ({ month, byDay, onOpen, onAddEvent }: CalendarAgendaProps) => {
  const days = [...byDay.keys()].sort();
  const todayDay = today();

  if (days.length === 0) {
    return (
      <EmptyState
        icon={<CalendarDays size={20} />}
        title={`Nothing in ${monthLabel(month)}`}
        description="No expected events or transactions this month."
      />
    );
  }

  return (
    <ol aria-label={`${monthLabel(month)} agenda`} className="space-y-5">
      {days.map((day) => {
        const items = byDay.get(day) ?? [];
        return (
          <li key={day} aria-current={day === todayDay ? "date" : undefined}>
            <div className="mb-2 flex items-center gap-2">
              <h3
                className={cn(
                  "text-sm font-semibold",
                  day === todayDay ? "text-primary" : "text-foreground",
                )}
              >
                {formatDay(day)}
                {day === todayDay && <span className="font-normal"> · Today</span>}
              </h3>
              <Money
                value={netOf(items)}
                currency={BUDGET_CURRENCY}
                tone="auto"
                signed
                size="sm"
                className="ml-auto text-sm"
              />
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Add expected event on ${formatDay(day)}`}
                onClick={() => onAddEvent(day)}
              >
                <CalendarPlus aria-hidden="true" />
              </Button>
            </div>
            <CalendarDayList items={items} label={`Items on ${formatDay(day)}`} onOpen={onOpen} />
          </li>
        );
      })}
    </ol>
  );
};
