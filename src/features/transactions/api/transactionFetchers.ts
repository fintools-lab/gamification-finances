import { expectStatus, legacyAuth } from "@/api/legacy-client";
import { apiClient } from "@/config/api-client";
import type {
  ApiResponse,
  CreateTransactionDto,
  FinancialSummary,
  MonthlySummary,
  Pagination,
  Transaction,
  TransactionFilters,
  TransactionTotals,
  UpdateTransactionDto,
} from "@/types/api";

/*
 * Legacy fetchers: /transactions CRUD and summaries aren't in the OpenAPI spec
 * yet (only the xlsx import is). Moved from src/services/transaction.service.ts.
 * Delete each one as soon as its route lands in the spec.
 */

export interface TransactionPage {
  transactions: Transaction[];
  pagination: Pagination;
  /** Totals over the whole filtered set, not just this page. */
  totals: TransactionTotals | null;
}

type ListBody = ApiResponse<Transaction[]> & {
  pagination: Pagination;
  totals?: TransactionTotals;
};

const toQuery = (filters: TransactionFilters): string => {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") params.append(key, String(value));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
};

// TODO(openapi): GET /transactions missing from spec
export const fetchTransactions = async (filters: TransactionFilters): Promise<TransactionPage> => {
  const result = await apiClient.get<ListBody>(`/transactions${toQuery(filters)}`, legacyAuth());
  const body = expectStatus(result, 200);
  return {
    transactions: body.data ?? [],
    pagination: body.pagination,
    totals: body.totals ?? null,
  };
};

/** The API's largest page (`limit` max 100). */
const MAX_PAGE_SIZE = 100;

/**
 * Every transaction between two days (inclusive), all pages. The API has no
 * "no limit" option, so this walks the pages; a month is usually one request.
 */
export const fetchTransactionsInRange = async (
  startDate: string,
  endDate: string,
): Promise<Transaction[]> => {
  // endDate is compared with `lte`: include the whole last day.
  const filters = { startDate, endDate: `${endDate}T23:59:59.999Z`, limit: MAX_PAGE_SIZE };
  const first = await fetchTransactions({ ...filters, page: 1 });
  const pages = first.pagination?.pages ?? 1;
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, i) =>
      fetchTransactions({ ...filters, page: i + 2 }),
    ),
  );
  return [first, ...rest].flatMap((p) => p.transactions);
};

// TODO(openapi): POST /transactions missing from spec
export const createTransaction = async (dto: CreateTransactionDto): Promise<Transaction> => {
  const result = await apiClient.post<ApiResponse<Transaction>>("/transactions", {
    body: { ...dto },
    ...legacyAuth(),
  });
  return expectStatus(result, 201).data;
};

// TODO(openapi): PUT /transactions/{id} missing from spec
export const updateTransaction = async (
  id: string,
  dto: UpdateTransactionDto,
): Promise<Transaction> => {
  const result = await apiClient.put<ApiResponse<Transaction>>(`/transactions/${id}`, {
    body: { ...dto },
    ...legacyAuth(),
  });
  return expectStatus(result, 200).data;
};

// TODO(openapi): DELETE /transactions/{id} missing from spec
export const deleteTransaction = async (id: string): Promise<void> => {
  const result = await apiClient.delete<ApiResponse<void>>(`/transactions/${id}`, legacyAuth());
  expectStatus(result, 200);
};

// TODO(openapi): GET /transactions/summary missing from spec
export const fetchTransactionSummary = async (): Promise<FinancialSummary> => {
  const result = await apiClient.get<ApiResponse<FinancialSummary>>(
    "/transactions/summary",
    legacyAuth(),
  );
  return expectStatus(result, 200).data;
};

/** `month` is 1-based here — the API's convention for this route. */
// TODO(openapi): GET /transactions/monthly/{year}/{month} missing from spec
export const fetchMonthlySummary = async (year: number, month: number): Promise<MonthlySummary> => {
  const result = await apiClient.get<ApiResponse<MonthlySummary>>(
    `/transactions/monthly/${year}/${month}`,
    legacyAuth(),
  );
  return expectStatus(result, 200).data;
};
