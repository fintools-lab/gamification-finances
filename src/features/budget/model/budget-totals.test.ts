import { describe, expect, it } from "vitest";

import {
  calculateBudgetTotals,
  nextPeriod,
  normalizeBudget,
} from "@/features/budget/model/budget-totals";
import type { Budget } from "@/types/budget";

const budget = (overrides: Partial<Budget> = {}): Budget => ({
  id: "b1",
  userId: "u1",
  year: 2026,
  month: 4,
  incomeItems: [],
  expenseItems: [],
  createdAt: "",
  updatedAt: "",
  ...overrides,
});

const income = (amount: number) => ({
  description: "x",
  amount,
  type: "Cash" as const,
  accountId: "a1",
});
const expense = (amount: number) => ({ description: "x", amount, type: "Fixed" as const });

describe("budget totals", () => {
  it("normalizes missing item arrays", () => {
    const raw = {
      ...budget(),
      incomeItems: undefined,
      expenseItems: undefined,
    } as unknown as Budget;
    expect(normalizeBudget(raw)).toMatchObject({ incomeItems: [], expenseItems: [] });
  });

  it("computes savings and savings rate", () => {
    const totals = calculateBudgetTotals(
      budget({ incomeItems: [income(1000)], expenseItems: [expense(250)] }),
    );
    expect(totals).toEqual({ totalIncome: 1000, totalExpense: 250, savings: 750, savingsRate: 75 });
  });

  it("has a 0% savings rate when there is no income", () => {
    expect(calculateBudgetTotals(budget({ expenseItems: [expense(10)] })).savingsRate).toBe(0);
  });

  it("rolls December over into next January", () => {
    expect(nextPeriod({ year: 2026, month: 3 })).toEqual({ year: 2026, month: 4 });
    expect(nextPeriod({ year: 2026, month: 11 })).toEqual({ year: 2027, month: 0 });
  });
});
