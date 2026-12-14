import { CalendarClock, Plus } from "lucide-react";
import { useState } from "react";

import type { PlannedEvent } from "@/api/generated/models";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
} from "@/components/ui";
import { usePlannedEvents } from "@/features/budget/planned-events/api/plannedEventQueries";
import { PlannedEventFormModal } from "@/features/budget/planned-events/components/PlannedEventFormModal";
import { PlannedEventRow } from "@/features/budget/planned-events/components/PlannedEventRow";
import { occurrencesInYear } from "@/features/budget/planned-events/model/occurrences";
import { ErrorPanel } from "@/shared/errors";
import { MONTHS } from "@/types/budget";

export interface PlannedEventsTimelineProps {
  year: number;
}

/** null = closed, "new" = add, an event = edit. */
type Editing = null | "new" | PlannedEvent;

// TODO(i18n)
/**
 * The year's expected income and expenses (bonuses, birthdays…), month by
 * month. They also count in each month's tile above.
 */
export const PlannedEventsTimeline = ({ year }: PlannedEventsTimelineProps) => {
  const events = usePlannedEvents();
  const [editing, setEditing] = useState<Editing>(null);
  const occurrences = occurrencesInYear(events.data ?? [], year);
  const months = MONTHS.map((name, month) => ({
    name,
    items: occurrences.filter((o) => o.month === month),
  })).filter((m) => m.items.length > 0);

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0 px-4 sm:px-6">
        <div className="min-w-0">
          <CardTitle id="timeline-title">Expected in {year}</CardTitle>
          <CardDescription>Bonuses, birthdays and other dates that move money.</CardDescription>
        </div>
        <Button onClick={() => setEditing("new")} className="shrink-0">
          <Plus aria-hidden="true" />
          Add event
        </Button>
      </CardHeader>
      <CardContent className="px-4 sm:px-6">
        {events.isPending ? (
          <div className="space-y-2" aria-busy="true" aria-label="Loading expected events">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : events.isError ? (
          <ErrorPanel
            error={events.error}
            title="Couldn't load expected events"
            onRetry={() => void events.refetch()}
          />
        ) : months.length === 0 ? (
          <EmptyState
            icon={<CalendarClock size={20} />}
            title={`Nothing expected in ${year}`}
            description="Add a bonus you'll receive or an expense you know is coming, like a birthday."
            action={<Button onClick={() => setEditing("new")}>Add event</Button>}
          />
        ) : (
          <ol aria-labelledby="timeline-title" className="space-y-4">
            {months.map(({ name, items }) => (
              <li key={name}>
                <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {name}
                </h3>
                <ul className="divide-y divide-border">
                  {items.map((o) => (
                    <li key={`${o.event.id}-${o.day}`}>
                      <PlannedEventRow occurrence={o} onEdit={() => setEditing(o.event)} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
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
