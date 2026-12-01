import { TrendingDown, TrendingUp } from "lucide-react";

import { Stat } from "@/components/ui";
import { useMonthlySummary } from "@/features/transactions/api/transactionQueries";

const CURRENCY = "MXN";

export interface MonthlySummaryStatsProps {
  year: number;
  /** 0-based month. */
  month: number;
}

// TODO(i18n)
/**
 * Income, expenses and net for one month — three <Stat>s, returned as a
 * fragment so the caller's grid lays them out with its other tiles.
 */
export const MonthlySummaryStats = ({ year, month }: MonthlySummaryStatsProps) => {
  const { data: monthly, isPending } = useMonthlySummary(year, month);

  return (
    <>
      <Stat
        label="Income (this month)"
        value={monthly?.totalIncome ?? 0}
        currency={CURRENCY}
        tone="income"
        icon={<TrendingUp size={16} />}
        loading={isPending}
      />
      <Stat
        label="Expenses (this month)"
        value={monthly?.totalExpense ?? 0}
        currency={CURRENCY}
        tone="expense"
        icon={<TrendingDown size={16} />}
        loading={isPending}
      />
      <Stat
        label="Net (this month)"
        value={monthly?.netBalance ?? 0}
        currency={CURRENCY}
        tone="auto"
        loading={isPending}
      />
    </>
  );
};
