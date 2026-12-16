import { Copy, Plus } from "lucide-react";

import { Button } from "@/components/ui";
import { MONTH_TILE } from "@/features/budget/components/BudgetMonthTile";
import { MonthHeading } from "@/features/budget/components/MonthHeading";
import { periodLabel } from "@/features/budget/model/period";
import { MonthEventsPreview } from "@/features/budget/planned-events/components/MonthEventsPreview";
import type { EventOccurrence } from "@/features/budget/planned-events/model/occurrences";
import { cn } from "@/lib/utils";
import { MONTHS, type Budget } from "@/types/budget";

export interface EmptyMonthTileProps {
  year: number;
  month: number;
  isCurrent: boolean;
  /** The month before, when it has a budget — offers "Copy". */
  previousBudget: Budget | null;
  /** Expected events this month (shown so you plan around them). */
  events?: EventOccurrence[];
  /** True while THIS month's budget is being created. */
  isCreating: boolean;
  /** Disables the actions while any month is being created. */
  disabled: boolean;
  onPlan: () => void;
  // eslint-disable-next-line no-unused-vars
  onCopy: (source: Budget) => void;
}

// TODO(i18n)
/** A month with no budget yet: plan it from scratch, or copy last month's plan. */
export const EmptyMonthTile = ({
  year,
  month,
  isCurrent,
  previousBudget,
  events = [],
  isCreating,
  disabled,
  onPlan,
  onCopy,
}: EmptyMonthTileProps) => {
  const name = MONTHS[month];

  return (
    <div
      aria-current={isCurrent ? "date" : undefined}
      className={cn(MONTH_TILE, "border-dashed bg-muted/30", isCurrent && "ring-2 ring-ring")}
    >
      <MonthHeading name={name} isCurrent={isCurrent} />
      <p className="text-xs text-muted-foreground">Not planned yet</p>
      <MonthEventsPreview events={events} />
      <div className="mt-auto flex gap-2 sm:flex-col">
        <Button
          size="sm"
          className="flex-1 sm:flex-none"
          onClick={onPlan}
          disabled={disabled}
          aria-label={`Plan ${name} ${year}`}
        >
          <Plus aria-hidden="true" />
          {isCreating ? "Creating…" : `Plan ${name}`}
        </Button>
        {previousBudget && (
          <Button
            size="sm"
            variant="outline"
            className="flex-1 sm:flex-none"
            onClick={() => onCopy(previousBudget)}
            disabled={disabled}
            aria-label={`Copy ${periodLabel(previousBudget)} into ${name} ${year}`}
          >
            <Copy aria-hidden="true" />
            Copy {MONTHS[previousBudget.month]}
          </Button>
        )}
      </div>
    </div>
  );
};
