import { ArrowRight, CalendarClock, Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import type { PlannedEvent } from "@/api/generated/models";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Money,
  Skeleton,
} from "@/components/ui";
import { BUDGET_CURRENCY } from "@/features/budget/model/period";
import { usePlannedEvents } from "@/features/budget/planned-events/api/plannedEventQueries";
import { PlannedEventFormModal } from "@/features/budget/planned-events/components/PlannedEventFormModal";
import { PlannedEventRow } from "@/features/budget/planned-events/components/PlannedEventRow";
import { eventTotals, occurrencesInYear } from "@/features/budget/planned-events/model/occurrences";
import { ErrorPanel } from "@/shared/errors";
import { MONTHS } from "@/types/budget";

export interface MonthEventsCardProps {
  year: number;
  /** 0-based month. */
  month: number;
}

/** null = closed, "new" = add, an event = edit. */
type Editing = null | "new" | PlannedEvent;

// TODO(i18n)
/** The month's expected income and expenses (bonuses, birthdays…), for the dashboard. */
export const MonthEventsCard = ({ year, month }: MonthEventsCardProps) => {
  const events = usePlannedEvents();
  const [editing, setEditing] = useState<Editing>(null);
  const items = occurrencesInYear(events.data ?? [], year).filter((o) => o.month === month);
  const totals = eventTotals(items);
  const monthName = MONTHS[month];

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle id="month-events-title">Expected this month</CardTitle>
            <CardDescription>Bonuses, birthdays and other dates in {monthName}.</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild className="shrink-0">
            <Link to={`/budget?year=${year}`}>
              Timeline <ArrowRight className="ml-1 h-3 w-3" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {events.isPending ? (
          <div className="space-y-2" aria-busy="true" aria-label="Loading expected events">
            {[0, 1].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : events.isError ? (
          <ErrorPanel
            error={events.error}
            title="Couldn't load expected events"
            onRetry={() => void events.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<CalendarClock size={20} />}
            title={`Nothing expected in ${monthName}`}
            description="Add a bonus or an expense you know is coming, like a birthday."
            action={<Button onClick={() => setEditing("new")}>Add event</Button>}
          />
        ) : (
          <div className="space-y-3">
            <ul aria-labelledby="month-events-title" className="divide-y divide-border">
              {items.map((o) => (
                <li key={`${o.event.id}-${o.day}`}>
                  <PlannedEventRow occurrence={o} onEdit={() => setEditing(o.event)} />
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
              <dl className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {totals.income > 0 && (
                  <div className="flex gap-1.5">
                    <dt className="text-muted-foreground">In</dt>
                    <dd>
                      <Money
                        value={totals.income}
                        currency={BUDGET_CURRENCY}
                        tone="income"
                        signed
                        size="sm"
                      />
                    </dd>
                  </div>
                )}
                {totals.expense > 0 && (
                  <div className="flex gap-1.5">
                    <dt className="text-muted-foreground">Out</dt>
                    <dd>
                      <Money
                        value={-totals.expense}
                        currency={BUDGET_CURRENCY}
                        tone="auto"
                        signed
                        size="sm"
                      />
                    </dd>
                  </div>
                )}
              </dl>
              <Button variant="outline" size="sm" onClick={() => setEditing("new")}>
                <Plus aria-hidden="true" />
                Add event
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      {editing && (
        <PlannedEventFormModal
          event={editing === "new" ? null : editing}
          year={year}
          onClose={() => setEditing(null)}
        />
      )}
    </Card>
  );
};
