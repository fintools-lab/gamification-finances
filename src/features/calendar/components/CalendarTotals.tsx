import { Stat } from "@/components/ui";
import { BUDGET_CURRENCY } from "@/features/budget";
import type { CalendarTotals as Totals } from "@/features/calendar/model/calendar-items";

export interface CalendarTotalsProps {
  totals: Totals;
  expectedLoading: boolean;
  actualLoading: boolean;
}

// TODO(i18n)
/** The month's money in/out: expected (planned events) and actual (transactions). */
export const CalendarTotals = ({ totals, expectedLoading, actualLoading }: CalendarTotalsProps) => (
  <div className="grid gap-gutter sm:grid-cols-2 lg:grid-cols-4">
    <Stat
      label="Expected in"
      value={totals.expectedIn}
      currency={BUDGET_CURRENCY}
      tone="income"
      loading={expectedLoading}
    />
    <Stat
      label="Expected out"
      value={totals.expectedOut}
      currency={BUDGET_CURRENCY}
      tone="expense"
      loading={expectedLoading}
    />
    <Stat
      label="Actual in"
      value={totals.actualIn}
      currency={BUDGET_CURRENCY}
      tone="income"
      loading={actualLoading}
    />
    <Stat
      label="Actual out"
      value={totals.actualOut}
      currency={BUDGET_CURRENCY}
      tone="expense"
      loading={actualLoading}
    />
  </div>
);
