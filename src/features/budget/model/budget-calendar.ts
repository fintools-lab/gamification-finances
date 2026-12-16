import { calculateBudgetTotals } from "@/features/budget/model/budget-totals";
import {
  type EventOccurrence,
  eventTotals,
} from "@/features/budget/planned-events/model/occurrences";
import type { Budget } from "@/types/budget";

/** One month of the year grid. `month` is 0-based. */
export interface BudgetMonthSlot {
  year: number;
  month: number;
  /** This month's budget, if one was planned. */
  budget: Budget | null;
  /** The month before (December of last year for January) — source for "Copy". */
  previousBudget: Budget | null;
  /** Expected income/expenses (bonuses, birthdays) falling in this month. */
  events: EventOccurrence[];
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
  occurrences: EventOccurrence[] = [],
): BudgetMonthSlot[] => {
  const byPeriod = new Map(budgets.map((b) => [periodKey(b.year, b.month), b]));
  const find = (y: number, m: number) => byPeriod.get(periodKey(y, m)) ?? null;

  return Array.from({ length: 12 }, (_, month) => ({
    year,
    month,
    budget: find(year, month),
    previousBudget: month === 0 ? find(year - 1, 11) : find(year, month - 1),
    events: occurrences.filter((o) => o.month === month),
    isCurrent: today.getFullYear() === year && today.getMonth() === month,
  }));
};

/**
 * Planned income, expenses and savings across one year's budgets, plus the
 * year's expected events (they count in the plan).
 */
export const yearTotals = (
  budgets: Budget[],
  year: number,
  occurrences: EventOccurrence[] = [],
): YearTotals => {
  const events = eventTotals(occurrences);
  let income = events.income;
  let expense = events.expense;
  for (const budget of budgets) {
    if (budget.year !== year) continue;
    const totals = calculateBudgetTotals(budget);
    income += totals.totalIncome;
    expense += totals.totalExpense;
  }
  return { income, expense, savings: income - expense };
};

/** A planned month's totals with its expected events added in. */
export const monthTotals = (budget: Budget, events: EventOccurrence[]) => {
  const plan = calculateBudgetTotals(budget);
  const extra = eventTotals(events);
  const totalIncome = plan.totalIncome + extra.income;
  const totalExpense = plan.totalExpense + extra.expense;
  const savings = totalIncome - totalExpense;
  return {
    totalIncome,
    totalExpense,
    savings,
    savingsRate: totalIncome > 0 ? (savings / totalIncome) * 100 : 0,
  };
};
