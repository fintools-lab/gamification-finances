import { EmptyState } from "@/components/ui";
import {
  REVIEW_HEADER,
  REVIEW_LIST,
} from "@/features/transactions/xlsx-import/components/reviewLayout";
import { ReviewRow } from "@/features/transactions/xlsx-import/components/ReviewRow";
import {
  TX_REVIEW_COLS,
  TX_REVIEW_FROM,
} from "@/features/transactions/xlsx-import/components/reviewTransactionsLayout";
import type {
  ParsedTransaction,
  ReviewTransaction,
  TxRowErrors,
} from "@/features/transactions/xlsx-import/model/types";
import { cn } from "@/lib/utils";

interface ReviewTableProps {
  rows: ReviewTransaction[];
  currency: string;
  rowErrors: Record<string, TxRowErrors>;
  // eslint-disable-next-line no-unused-vars
  onEditRow: (id: string, patch: Partial<ParsedTransaction>) => void;
  // eslint-disable-next-line no-unused-vars
  onDeleteRow: (id: string) => void;
}

// TODO(i18n)
export const ReviewTable = ({
  rows,
  currency,
  rowErrors,
  onEditRow,
  onDeleteRow,
}: ReviewTableProps) => {
  if (rows.length === 0) {
    return (
      <EmptyState
        title="No transactions"
        description="The 'Budget track' sheet produced no transactions."
      />
    );
  }

  return (
    <div>
      <div aria-hidden className={cn(REVIEW_HEADER[TX_REVIEW_FROM], TX_REVIEW_COLS, "gap-x-3")}>
        <span>Date</span>
        <span>Vendor</span>
        <span>Amount</span>
        <span>Type</span>
        <span>Description</span>
        <span>Source</span>
        <span />
      </div>
      <ul aria-label="Transactions to import" className={REVIEW_LIST}>
        {rows.map((row) => (
          <ReviewRow
            key={row._id}
            row={row}
            currency={currency}
            errors={rowErrors[row._id]}
            onEdit={onEditRow}
            onDelete={onDeleteRow}
          />
        ))}
      </ul>
    </div>
  );
};
