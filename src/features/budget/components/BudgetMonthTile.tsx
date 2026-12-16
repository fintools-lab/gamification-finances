import { CalendarClock } from "lucide-react";
import { useId } from "react";
import { Link } from "react-router";

import { Money, Progress } from "@/components/ui";
import { MonthHeading } from "@/features/budget/components/MonthHeading";
import { monthTotals } from "@/features/budget/model/budget-calendar";
import { BUDGET_CURRENCY, periodLabel } from "@/features/budget/model/period";
import type { EventOccurrence } from "@/features/budget/planned-events/model/occurrences";
import { cn } from "@/lib/utils";
import { MONTHS, type Budget } from "@/types/budget";

export interface BudgetMonthTileProps {
  budget: Budget;
  /** Expected events this month; their amounts are included in the figures. */
  events?: EventOccurrence[];
  isCurrent: boolean;
}

/**
 * Shared tile frame: same size planned or not (from `sm`), so the grid stays
 * even. Phones stack one column, so tiles there are only as tall as needed.
 */
export const MONTH_TILE =
  "flex h-full flex-col gap-2 rounded-lg border bg-card p-4 shadow-xs sm:min-h-40";

// TODO(i18n)
/** A planned month: net savings up top, planned income/expenses, savings rate. */
export const BudgetMonthTile = ({ budget, events = [], isCurrent }: BudgetMonthTileProps) => {
  const { totalIncome, totalExpense, savings, savingsRate } = monthTotals(budget, events);
  const label = periodLabel(budget);
  const rate = Math.max(0, Math.min(100, savingsRate));
  // Short link name; the figures are read as its description.
  const figuresId = useId();

  return (
    <Link
      to={`/budget/${budget.id}`}
      aria-current={isCurrent ? "date" : undefined}
      aria-label={`Open ${label} budget`}
      aria-describedby={figuresId}
      className={cn(
        MONTH_TILE,
        "transition-shadow duration-fast ease-standard hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isCurrent && "ring-2 ring-ring",
      )}
    >
      <MonthHeading name={MONTHS[budget.month]} isCurrent={isCurrent} />
      <div id={figuresId} className="flex flex-1 flex-col gap-2">
        <Money value={savings} currency={BUDGET_CURRENCY} tone="auto" signed size="md" />
        <dl className="grid grid-cols-[auto_1fr] gap-x-2 text-xs text-muted-foreground">
          <dt>In</dt>
          <dd className="text-right">
            <Money value={totalIncome} currency={BUDGET_CURRENCY} size="sm" />
          </dd>
          <dt>Out</dt>
          <dd className="text-right">
            <Money value={totalExpense} currency={BUDGET_CURRENCY} size="sm" />
          </dd>
        </dl>
        {events.length > 0 && (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
            Incl. {events.length} expected {events.length === 1 ? "event" : "events"}
          </p>
        )}
        <div className="mt-auto flex items-center gap-2">
          <Progress value={rate} className="flex-1" aria-hidden="true" />
          <span className="text-xs tabular-nums text-muted-foreground">
            {savingsRate.toFixed(0)}% saved
          </span>
        </div>
      </div>
    </Link>
  );
};
