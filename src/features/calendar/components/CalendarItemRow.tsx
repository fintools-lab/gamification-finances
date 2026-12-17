import { CalendarClock, Receipt, Repeat } from "lucide-react";

import { Money } from "@/components/ui";
import { BUDGET_CURRENCY } from "@/features/budget";
import type { CalendarItem } from "@/features/calendar/model/calendar-items";
import { cn } from "@/lib/utils";

export interface CalendarItemRowProps {
  item: CalendarItem;
  onOpen: () => void;
}

// TODO(i18n)
/**
 * One item of a day: expected (dashed, clock icon) or an actual transaction
 * (filled, receipt icon). The whole row opens it for editing.
 */
export const CalendarItemRow = ({ item, onOpen }: CalendarItemRowProps) => {
  const expected = item.kind === "expected";
  const Icon = expected ? CalendarClock : Receipt;
  const kindLabel = expected ? "Expected" : "Transaction";

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Edit ${item.title} (${kindLabel.toLowerCase()})`}
      className={cn(
        "flex min-h-12 w-full items-center gap-3 rounded-md border px-3 py-2 text-left transition-colors duration-fast ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        expected
          ? "border-dashed border-border hover:bg-muted/50"
          : "border-transparent bg-muted/60 hover:bg-muted",
      )}
    >
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          <span className="truncate">{item.title}</span>
          {item.kind === "expected" && item.event.repeat === "yearly" && (
            <Repeat
              className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
              aria-label="every year"
            />
          )}
        </span>
        <span className="block text-xs text-muted-foreground">{kindLabel}</span>
      </span>
      <Money
        value={item.amount}
        currency={BUDGET_CURRENCY}
        tone="auto"
        signed
        size="sm"
        className="shrink-0"
      />
    </button>
  );
};
