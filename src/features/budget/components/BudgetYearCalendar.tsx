import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import { Button, Stat } from "@/components/ui";
import { useCreateBudget } from "@/features/budget/api/useBudgetMutations";
import { BudgetMonthTile } from "@/features/budget/components/BudgetMonthTile";
import { DuplicateBudgetModal } from "@/features/budget/components/DuplicateBudgetModal";
import { EmptyMonthTile } from "@/features/budget/components/EmptyMonthTile";
import { useBudgetYear } from "@/features/budget/hooks/useBudgetYear";
import { buildYearMonths, yearTotals } from "@/features/budget/model/budget-calendar";
import { BUDGET_CURRENCY } from "@/features/budget/model/period";
import { usePlannedEvents } from "@/features/budget/planned-events/api/plannedEventQueries";
import { PlannedEventsTimeline } from "@/features/budget/planned-events/components/PlannedEventsTimeline";
import { occurrencesInYear } from "@/features/budget/planned-events/model/occurrences";
import type { Budget } from "@/types/budget";

export interface BudgetYearCalendarProps {
  budgets: Budget[];
}

// TODO(i18n)
/**
 * The budget list as a year: one tile per month. Planned months open their
 * budget; empty ones are planned in one click or copied from the month before.
 */
export const BudgetYearCalendar = ({ budgets }: BudgetYearCalendarProps) => {
  const navigate = useNavigate();
  const { year, setYear } = useBudgetYear();
  const create = useCreateBudget();
  const [copySource, setCopySource] = useState<Budget | null>(null);

  // Expected events (bonuses, birthdays) count in the plan; until they load, months show the plan alone.
  const { data: events = [] } = usePlannedEvents();
  const occurrences = occurrencesInYear(events, year);
  const months = buildYearMonths(budgets, year, new Date(), occurrences);
  const totals = yearTotals(budgets, year, occurrences);
  const openBudget = (created: Budget) => navigate(`/budget/${created.id}`);

  // Failures (e.g. 409, month already taken) are toasted by the MutationCache.
  const handlePlan = (month: number) => create.mutate({ year, month }, { onSuccess: openBudget });

  return (
    <section aria-labelledby="budget-year" className="space-y-stack">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setYear(year - 1)}
          aria-label="Previous year"
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <h2 id="budget-year" className="min-w-16 text-center text-xl font-semibold tabular-nums">
          {year}
        </h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setYear(year + 1)}
          aria-label="Next year"
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>

      <div className="grid gap-gutter md:grid-cols-2 xl:grid-cols-3">
        <Stat
          label="Planned income"
          value={totals.income}
          currency={BUDGET_CURRENCY}
          tone="income"
        />
        <Stat
          label="Planned expenses"
          value={totals.expense}
          currency={BUDGET_CURRENCY}
          tone="expense"
        />
        <Stat
          label="Net savings"
          value={totals.savings}
          currency={BUDGET_CURRENCY}
          tone="auto"
          className="md:col-span-2 xl:col-span-1"
        />
      </div>

      <ol
        className="grid gap-gutter sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        aria-label={`${year} by month`}
      >
        {months.map((slot) => (
          <li key={slot.month}>
            {slot.budget ? (
              <BudgetMonthTile
                budget={slot.budget}
                events={slot.events}
                isCurrent={slot.isCurrent}
              />
            ) : (
              <EmptyMonthTile
                year={year}
                month={slot.month}
                isCurrent={slot.isCurrent}
                previousBudget={slot.previousBudget}
                events={slot.events}
                isCreating={create.isPending && create.variables?.month === slot.month}
                disabled={create.isPending}
                onPlan={() => handlePlan(slot.month)}
                onCopy={setCopySource}
              />
            )}
          </li>
        ))}
      </ol>

      <PlannedEventsTimeline year={year} />

      {copySource && (
        <DuplicateBudgetModal
          sourceBudget={copySource}
          onClose={() => setCopySource(null)}
          onDuplicated={openBudget}
        />
      )}
    </section>
  );
};
