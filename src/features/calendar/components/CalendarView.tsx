import { useState } from "react";

import type { PlannedEvent } from "@/api/generated/models";
import { BentoGrid, BentoItem, Card, CardContent, Skeleton } from "@/components/ui";
import { PlannedEventFormModal, useBudgetsList } from "@/features/budget";
import { CalendarAgenda } from "@/features/calendar/components/CalendarAgenda";
import { CalendarDayPanel } from "@/features/calendar/components/CalendarDayPanel";
import { CalendarMonthGrid } from "@/features/calendar/components/CalendarMonthGrid";
import { CalendarToolbar } from "@/features/calendar/components/CalendarToolbar";
import { CalendarTotals } from "@/features/calendar/components/CalendarTotals";
import { useCalendarMonth } from "@/features/calendar/hooks/useCalendarMonth";
import type { CalendarItem } from "@/features/calendar/model/calendar-items";
import {
  type CalendarMonth,
  dayInMonth,
  monthBounds,
  monthOf,
  shiftMonth,
} from "@/features/calendar/model/month-grid";
import { TransactionDetailsModal } from "@/features/transactions";
import { today } from "@/lib/dates";
import { ErrorPanel } from "@/shared/errors";
import type { Transaction } from "@/types/api";
import type { Budget } from "@/types/budget";

const NO_BUDGETS: Budget[] = [];

export interface CalendarViewProps {
  month: CalendarMonth;
  // eslint-disable-next-line no-unused-vars
  onMonthChange: (month: CalendarMonth) => void;
}

/** null = closed; a day = add on that day; an event = edit it. */
type EventEditing = null | { day: string } | { event: PlannedEvent };

// TODO(i18n)
/**
 * The owner's timeline on a calendar: expected events and actual
 * transactions per day, month totals, and a panel for the selected day.
 * A month grid from `md`; an agenda list on phones.
 */
export const CalendarView = ({ month, onMonthChange }: CalendarViewProps) => {
  const { byDay, totals, events, transactions } = useCalendarMonth(month);
  const { data: budgets = NO_BUDGETS } = useBudgetsList();
  const [picked, setPicked] = useState<string | null>(null);
  const [eventEditing, setEventEditing] = useState<EventEditing>(null);
  const [txEditing, setTxEditing] = useState<Transaction | null>(null);

  const todayDay = today();
  // A pick from another month doesn't carry over: default to today, else the 1st.
  const selectedDay =
    picked && dayInMonth(picked, month)
      ? picked
      : dayInMonth(todayDay, month)
        ? todayDay
        : monthBounds(month).first;

  const handleOpen = (item: CalendarItem) =>
    item.kind === "expected"
      ? setEventEditing({ event: item.event })
      : setTxEditing(item.transaction);

  const handleToday = () => {
    setPicked(todayDay);
    onMonthChange(monthOf(new Date()));
  };

  const isLoading = events.isPending || transactions.isPending;

  return (
    <div className="space-y-stack">
      <CalendarTotals
        totals={totals}
        expectedLoading={events.isPending}
        actualLoading={transactions.isPending}
      />

      {events.isError && (
        <ErrorPanel
          size="compact"
          error={events.error}
          title="Couldn't load expected events"
          onRetry={() => void events.refetch()}
        />
      )}
      {transactions.isError && (
        <ErrorPanel
          size="compact"
          error={transactions.error}
          title="Couldn't load transactions"
          onRetry={() => void transactions.refetch()}
        />
      )}

      <BentoGrid>
        <BentoItem span={8} from="xl">
          <Card>
            <CardContent className="space-y-4 p-4 sm:p-card">
              <CalendarToolbar
                month={month}
                onPrevious={() => onMonthChange(shiftMonth(month, -1))}
                onNext={() => onMonthChange(shiftMonth(month, 1))}
                onToday={handleToday}
              />
              {isLoading ? (
                <Skeleton className="h-96 w-full" aria-busy="true" aria-label="Loading calendar" />
              ) : (
                <>
                  <div className="hidden md:block">
                    <CalendarMonthGrid
                      month={month}
                      byDay={byDay}
                      selectedDay={selectedDay}
                      onSelectDay={setPicked}
                    />
                  </div>
                  <div className="md:hidden">
                    <CalendarAgenda
                      month={month}
                      byDay={byDay}
                      onOpen={handleOpen}
                      onAddEvent={(day) => setEventEditing({ day })}
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </BentoItem>
        <BentoItem span={4} from="xl" className="hidden md:block">
          <CalendarDayPanel
            day={selectedDay}
            items={byDay.get(selectedDay) ?? []}
            onOpen={handleOpen}
            onAddEvent={() => setEventEditing({ day: selectedDay })}
          />
        </BentoItem>
      </BentoGrid>

      {eventEditing && (
        <PlannedEventFormModal
          event={"event" in eventEditing ? eventEditing.event : null}
          year={month.year}
          defaultDate={"day" in eventEditing ? eventEditing.day : undefined}
          onClose={() => setEventEditing(null)}
        />
      )}
      <TransactionDetailsModal
        transaction={txEditing}
        budgets={budgets}
        onClose={() => setTxEditing(null)}
      />
    </div>
  );
};
