import { firstDayOfMonth, toDay } from "@/lib/dates";
import type { Budget } from "@/types/budget";

/** The budget that covers a `yyyy-mm-dd` day (budgets are monthly; `month` is 0-based). */
export const findBudgetIdForDay = (
  budgets: readonly Pick<Budget, "id" | "year" | "month">[],
  day: string,
): string | null => {
  const [year, month] = day.split("-").map(Number);
  return budgets.find((b) => b.year === year && b.month === month - 1)?.id ?? null;
};

/** Today when it falls in the budget's month, otherwise the month's first day. */
export const defaultDayForBudget = (budget: Pick<Budget, "year" | "month">): string => {
  const today = new Date();
  return today.getFullYear() === budget.year && today.getMonth() === budget.month
    ? toDay(today)
    : firstDayOfMonth(budget.year, budget.month);
};
