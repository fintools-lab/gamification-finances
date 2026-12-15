import { Repeat } from "lucide-react";

import { Money } from "@/components/ui";
import { BUDGET_CURRENCY } from "@/features/budget/model/period";
import {
  type EventOccurrence,
  signedAmount,
} from "@/features/budget/planned-events/model/occurrences";
import { formatShortDay } from "@/lib/dates";

export interface PlannedEventRowProps {
  occurrence: EventOccurrence;
  onEdit: () => void;
}

// TODO(i18n)
/** One expected event on the timeline; the whole row opens it for editing. */
export const PlannedEventRow = ({ occurrence: { event, day }, onEdit }: PlannedEventRowProps) => (
  <button
    type="button"
    onClick={onEdit}
    aria-label={`Edit ${event.title}, ${formatShortDay(day)}`}
    className="flex min-h-12 w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors duration-fast ease-standard hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  >
    <span className="w-14 shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
      {formatShortDay(day)}
    </span>
    <span className="min-w-0 flex-1">
      <span className="flex items-start gap-1.5 text-sm font-medium text-foreground">
        {/* Wraps to 2 lines on phones rather than hiding the name. */}
        <span className="line-clamp-2 break-words">{event.title}</span>
        {event.repeat === "yearly" && (
          <Repeat
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground"
            aria-label="every year"
          />
        )}
      </span>
      {event.note && (
        <span className="block truncate text-xs text-muted-foreground">{event.note}</span>
      )}
    </span>
    <Money
      value={signedAmount(event)}
      currency={BUDGET_CURRENCY}
      tone="auto"
      signed
      size="sm"
      className="shrink-0"
    />
  </button>
);
