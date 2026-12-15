import { FileSpreadsheet } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { Button, PageHeader } from "@/components/ui";
import { useBudgetsList } from "@/features/budget";
import {
  DEFAULT_FILTERS,
  TransactionFiltersCard,
  TransactionsPanel,
  TransactionSummaryStats,
  findBudgetIdForDay,
  hasActiveFilters,
  toTransactionFilters,
} from "@/features/transactions";
import { today } from "@/lib/dates";
import type { Budget } from "@/types/budget";

const PAGE_SIZE = 10;
const NO_BUDGETS: Budget[] = [];

const TransactionsPage = () => {
  const { data: budgets = NO_BUDGETS } = useBudgetsList();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const handleReset = () => setFilters(DEFAULT_FILTERS);

  return (
    <div className="space-y-stack">
      <PageHeader
        title="Transactions"
        description="All income & expenses across your budgets. Every change updates your account balance."
        actions={
          <Button variant="outline" asChild>
            <Link to="/transactions/import-xlsx">
              <FileSpreadsheet aria-hidden="true" />
              Import Excel
            </Link>
          </Button>
        }
      />

      <TransactionSummaryStats />

      <TransactionFiltersCard
        value={filters}
        budgets={budgets}
        onChange={setFilters}
        onReset={handleReset}
      />

      <TransactionsPanel
        title="All Transactions"
        filters={toTransactionFilters(filters)}
        pageSize={PAGE_SIZE}
        budgets={budgets}
        defaultDate={today()}
        resolveBudgetId={(day) => findBudgetIdForDay(budgets, day)}
        hasActiveFilters={hasActiveFilters(filters)}
        onClearFilters={handleReset}
      />
    </div>
  );
};

export default TransactionsPage;
