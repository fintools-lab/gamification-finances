import { calculateBudgetTotals } from "@/features/budget/model/budget-totals";
import type { Budget } from "@/types/budget";

/** One month of the year grid. `month` is 0-based. */
export interface BudgetMonthSlot {
  year: number;
  month: number;
  /** This month's budget, if one was planned. */
  budget: Budget | null;
  /** The month before (December of last year for January) — source for "Copy". */
  previousBudget: Budget | null;
  isCurrent: boolean;
}

export interface YearTotals {
  income: number;
  expense: number;
  savings: number;
}

const periodKey = (year: number, month: number) => `${year}-${month}`;

/** The 12 months of `year`, each with its budget (if any) and the month before's. */
export const buildYearMonths = (
  budgets: Budget[],
  year: number,
  today: Date = new Date(),
): BudgetMonthSlot[] => {
  const byPeriod = new Map(budgets.map((b) => [periodKey(b.year, b.month), b]));
  const find = (y: number, m: number) => byPeriod.get(periodKey(y, m)) ?? null;

  return Array.from({ length: 12 }, (_, month) => ({
    year,
    month,
    budget: find(year, month),
    previousBudget: month === 0 ? find(year - 1, 11) : find(year, month - 1),
    isCurrent: today.getFullYear() === year && today.getMonth() === month,
  }));
};

/** Planned income, expenses and savings across one year's budgets. */
export const yearTotals = (budgets: Budget[], year: number): YearTotals => {
  let income = 0;
  let expense = 0;
  for (const budget of budgets) {
    if (budget.year !== year) continue;
    const totals = calculateBudgetTotals(budget);
    income += totals.totalIncome;
    expense += totals.totalExpense;
  }
  return { income, expense, savings: income - expense };
};
