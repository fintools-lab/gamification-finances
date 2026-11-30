import { describe, expect, it } from "vitest";

import { buildYearMonths, yearTotals } from "@/features/budget/model/budget-calendar";
import type { Budget } from "@/types/budget";

const budget = (id: string, year: number, month: number, income = 0, expense = 0): Budget => ({
  id,
  userId: "u1",
  year,
  month,
  incomeItems: income
    ? [{ id: `${id}-i`, description: "Salary", amount: income, type: "Transfer", accountId: "a1" }]
    : [],
  expenseItems: expense
    ? [{ id: `${id}-e`, description: "Rent", amount: expense, type: "Fixed" }]
    : [],
  createdAt: "",
  updatedAt: "",
});

describe("buildYearMonths", () => {
  const budgets = [budget("dec25", 2025, 11), budget("jan26", 2026, 0), budget("mar26", 2026, 2)];

  it("always returns the 12 months of the year, with their budget or null", () => {
    const months = buildYearMonths(budgets, 2026, new Date(2026, 4, 15));

    expect(months).toHaveLength(12);
    expect(months.map((m) => m.budget?.id ?? null).slice(0, 4)).toEqual([
      "jan26",
      null,
      "mar26",
      null,
    ]);
  });

  it("links each month to the one before, January to last December", () => {
    const months = buildYearMonths(budgets, 2026, new Date(2026, 4, 15));

    expect(months[0].previousBudget?.id).toBe("dec25");
    expect(months[1].previousBudget?.id).toBe("jan26");
    expect(months[2].previousBudget).toBeNull();
    expect(months[3].previousBudget?.id).toBe("mar26");
  });

  it("marks only today's month as current", () => {
    expect(
      buildYearMonths([], 2026, new Date(2026, 4, 15))
        .filter((m) => m.isCurrent)
        .map((m) => m.month),
    ).toEqual([4]);
    expect(buildYearMonths([], 2025, new Date(2026, 4, 15)).some((m) => m.isCurrent)).toBe(false);
  });
});

describe("yearTotals", () => {
  it("sums the planned income and expenses of that year only", () => {
    const budgets = [
      budget("a", 2026, 0, 30000, 20000),
      budget("b", 2026, 1, 30000, 31000),
      budget("c", 2025, 11, 99999, 0),
    ];
    expect(yearTotals(budgets, 2026)).toEqual({ income: 60000, expense: 51000, savings: 9000 });
  });
});
