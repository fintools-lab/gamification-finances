import { Money } from "@/components/ui";
import { BUDGET_CURRENCY } from "@/features/budget/model/period";
import {
  type EventOccurrence,
  signedAmount,
} from "@/features/budget/planned-events/model/occurrences";

const MAX_SHOWN = 2;

export interface MonthEventsPreviewProps {
  events: EventOccurrence[];
}

// TODO(i18n)
/** The first expected events of a month, for a month tile: "Mom's birthday −MX$1,500". */
export const MonthEventsPreview = ({ events }: MonthEventsPreviewProps) => {
  if (events.length === 0) return null;
  const rest = events.length - MAX_SHOWN;

  return (
    <ul className="space-y-0.5 text-xs" aria-label="Expected this month">
      {events.slice(0, MAX_SHOWN).map(({ event, day }) => (
        <li key={`${event.id}-${day}`} className="flex items-baseline justify-between gap-2">
          <span className="truncate text-muted-foreground">{event.title}</span>
          <Money
            value={signedAmount(event)}
            currency={BUDGET_CURRENCY}
            tone="auto"
            signed
            size="sm"
            className="shrink-0 text-xs"
          />
        </li>
      ))}
      {rest > 0 && <li className="text-muted-foreground">+{rest} more</li>}
    </ul>
  );
};
