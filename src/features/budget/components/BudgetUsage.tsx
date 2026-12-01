import { Link } from "react-router";

import { Money, Progress } from "@/components/ui";
import { BUDGET_CURRENCY } from "@/features/budget/model/period";

// TODO(i18n)
export interface BudgetUsageProps {
  budgetId: string;
  totalIncome: number;
  totalExpense: number;
  savings: number;
  spent: number;
}

/** Progress of spending against the planned expenses. */
export const BudgetUsage = ({
  budgetId,
  totalIncome,
  totalExpense,
  savings,
  spent,
}: BudgetUsageProps) => {
  if (totalExpense <= 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        This budget has no expense items yet.{" "}
        <Link to={`/budget/${budgetId}`} className="text-primary underline underline-offset-2">
          Add some
        </Link>
        .
      </p>
    );
  }

  const pct = Math.min(100, (spent / totalExpense) * 100);
  const remaining = totalExpense - spent;

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-2">
          <span className="text-sm font-medium">Expenses used</span>
          <span className="text-sm text-muted-foreground">
            <Money value={spent} currency={BUDGET_CURRENCY} size="sm" />
            {" / "}
            <Money value={totalExpense} currency={BUDGET_CURRENCY} size="sm" />
          </span>
        </div>
        <Progress value={pct} aria-label="Planned expenses used" />
        <p
          className={
            remaining >= 0 ? "mt-1 text-xs text-muted-foreground" : "mt-1 text-xs text-danger"
          }
        >
          {remaining >= 0 ? (
            <>
              <Money value={remaining} currency={BUDGET_CURRENCY} size="sm" /> remaining (
              {(100 - pct).toFixed(0)}%)
            </>
          ) : (
            <>
              Over budget by{" "}
              <Money
                value={Math.abs(remaining)}
                currency={BUDGET_CURRENCY}
                size="sm"
                tone="expense"
              />
            </>
          )}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Planned income</p>
          <Money value={totalIncome} currency={BUDGET_CURRENCY} size="sm" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Net savings target</p>
          <Money value={savings} currency={BUDGET_CURRENCY} size="sm" />
        </div>
      </div>
    </div>
  );
};
