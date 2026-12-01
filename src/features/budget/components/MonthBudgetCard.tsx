import { ArrowRight, Plus } from "lucide-react";
import { Link } from "react-router";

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
import { useBudgetsList } from "@/features/budget/api/budgetQueries";
import { BudgetUsage } from "@/features/budget/components/BudgetUsage";
import { calculateBudgetTotals } from "@/features/budget/model/budget-totals";
import { periodLabel } from "@/features/budget/model/period";
import { MONTHS } from "@/types/budget";

export interface MonthBudgetCardProps {
  year: number;
  /** 0-based month. */
  month: number;
  /**
   * Spent so far this month, or `undefined` while loading. Passed in because
   * it's a transactions figure, and transactions already depend on budget —
   * the page composes the two (no feature cycle).
   */
  spent: number | undefined;
}

// TODO(i18n)
/** This month's plan vs. what's been spent so far. */
export const MonthBudgetCard = ({ year, month, spent }: MonthBudgetCardProps) => {
  const { data: budgets, isPending } = useBudgetsList({ year, month });
  const budget = budgets?.[0] ?? null;
  const monthName = MONTHS[month];

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle>Budget · {periodLabel({ year, month })}</CardTitle>
            <CardDescription>
              {budget
                ? "How much of your planned expenses you've used so far."
                : "No budget for this month yet."}
            </CardDescription>
          </div>
          {budget && (
            <Button variant="ghost" size="sm" asChild className="shrink-0">
              <Link to={`/budget/${budget.id}`}>
                View <ArrowRight className="ml-1 h-3 w-3" aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isPending || (budget && spent === undefined) ? (
          <div className="space-y-3" aria-busy="true">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-2 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : !budget ? (
          <EmptyState
            title="No budget yet"
            description={`Plan your ${monthName.toLowerCase()} income and expenses to start tracking.`}
            action={
              <Button asChild>
                <Link to={`/budget?year=${year}`}>
                  <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
                  Plan {monthName}
                </Link>
              </Button>
            }
          />
        ) : (
          <BudgetUsage budgetId={budget.id} {...calculateBudgetTotals(budget)} spent={spent ?? 0} />
        )}
      </CardContent>
    </Card>
  );
};
