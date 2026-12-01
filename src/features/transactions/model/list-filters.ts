import type { TransactionFilters, TransactionType } from "@/types/api";

/** The filter form's values. Empty strings mean "any". */
export interface TransactionListFilterValues {
  budgetId: string;
  type: "all" | TransactionType;
  /** yyyy-mm-dd */
  startDate: string;
  endDate: string;
}

export const DEFAULT_FILTERS: TransactionListFilterValues = {
  budgetId: "",
  type: "all",
  startDate: "",
  endDate: "",
};

/** How many filters narrow the list (shown on the collapsed phone toggle). */
export const countActiveFilters = (values: TransactionListFilterValues): number =>
  [
    values.budgetId !== "",
    values.type !== "all",
    values.startDate !== "",
    values.endDate !== "",
  ].filter(Boolean).length;

export const hasActiveFilters = (values: TransactionListFilterValues): boolean =>
  countActiveFilters(values) > 0;

/** Form values → API filters, dropping the "any" values. */
export const toTransactionFilters = (
  values: TransactionListFilterValues,
): Omit<TransactionFilters, "page" | "limit"> => ({
  ...(values.budgetId && { budgetId: values.budgetId }),
  ...(values.type !== "all" && { type: values.type }),
  ...(values.startDate && { startDate: values.startDate }),
  ...(values.endDate && { endDate: values.endDate }),
});
