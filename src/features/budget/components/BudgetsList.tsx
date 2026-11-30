import { Skeleton } from "@/components/ui";
import { useBudgetsList } from "@/features/budget/api/budgetQueries";
import { BudgetYearCalendar } from "@/features/budget/components/BudgetYearCalendar";
import { ErrorPanel } from "@/shared/errors";

/**
 * Loads all budgets (January's "Copy" needs last December) and shows them
 * as a year of month tiles.
 */
export const BudgetsList = () => {
  const { data: budgets, isPending, isError, error, refetch } = useBudgetsList();

  if (isPending) {
    return (
      <div className="space-y-stack" aria-busy="true" aria-label="Loading budgets">
        <Skeleton className="h-9 w-40" />
        <div className="grid gap-gutter md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid gap-gutter sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 12 }, (_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorPanel error={error} title="Couldn't load budgets" onRetry={() => void refetch()} />
    );
  }

  return <BudgetYearCalendar budgets={budgets} />;
};
