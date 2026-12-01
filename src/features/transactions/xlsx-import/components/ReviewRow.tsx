import { Trash2 } from "lucide-react";

import {
  Button,
  Input,
  MoneyInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { ReviewField } from "@/features/transactions/xlsx-import/components/ReviewField";
import { REVIEW_ROW } from "@/features/transactions/xlsx-import/components/reviewLayout";
import {
  TX_REVIEW_CELL as CELL,
  TX_REVIEW_COLS,
  TX_REVIEW_FROM as FROM,
} from "@/features/transactions/xlsx-import/components/reviewTransactionsLayout";
import type {
  ParsedTransaction,
  ReviewTransaction,
  TransactionType,
  TxRowErrors,
} from "@/features/transactions/xlsx-import/model/types";
import { cn } from "@/lib/utils";

interface ReviewRowProps {
  row: ReviewTransaction;
  currency: string;
  errors?: TxRowErrors;
  // eslint-disable-next-line no-unused-vars
  onEdit: (id: string, patch: Partial<ParsedTransaction>) => void;
  // eslint-disable-next-line no-unused-vars
  onDelete: (id: string) => void;
}

// TODO(i18n)
/** One parsed transaction, editable before import. */
export const ReviewRow = ({ row, currency, errors, onEdit, onDelete }: ReviewRowProps) => (
  <li className={cn(REVIEW_ROW, TX_REVIEW_COLS)}>
    <ReviewField label="Date" from={FROM} error={errors?.date} className={CELL.date}>
      {(a11y) => (
        <Input
          {...a11y}
          type="date"
          value={row.date ? row.date.slice(0, 10) : ""}
          onChange={(e) => onEdit(row._id, { date: e.target.value })}
        />
      )}
    </ReviewField>

    <ReviewField label="Vendor" from={FROM} error={errors?.vendor} className={CELL.vendor}>
      {(a11y) => (
        <Input
          {...a11y}
          value={row.vendor}
          placeholder="Vendor"
          onChange={(e) => onEdit(row._id, { vendor: e.target.value })}
        />
      )}
    </ReviewField>

    <ReviewField label="Amount" from={FROM} error={errors?.amount} className={CELL.amount}>
      {(a11y) => (
        <MoneyInput
          {...a11y}
          value={row.amount ?? null}
          currency={currency}
          onChange={(v) => onEdit(row._id, { amount: v ?? 0 })}
        />
      )}
    </ReviewField>

    <ReviewField label="Type" from={FROM} className={CELL.type}>
      {(a11y) => (
        <Select
          value={row.type}
          onValueChange={(v) => onEdit(row._id, { type: v as TransactionType })}
        >
          <SelectTrigger {...a11y}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="income">Income</SelectItem>
            <SelectItem value="expense">Expense</SelectItem>
          </SelectContent>
        </Select>
      )}
    </ReviewField>

    <ReviewField label="Description" from={FROM} className={CELL.description}>
      {(a11y) => (
        <Input
          {...a11y}
          value={row.description ?? ""}
          placeholder="—"
          onChange={(e) => onEdit(row._id, { description: e.target.value })}
        />
      )}
    </ReviewField>

    {/* Read-only: accounts come from the payment-source map above. */}
    <div className={cn(CELL.source, "min-w-0 space-y-1")}>
      <span className="block text-xs font-medium text-muted-foreground xl:sr-only">Source</span>
      <p className="truncate py-2 text-sm text-muted-foreground">
        {row.paymentSource ?? "— (default)"}
      </p>
    </div>

    <div className={CELL.remove}>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Remove ${row.vendor || "row"}`}
        onClick={() => onDelete(row._id)}
      >
        <Trash2 className="text-danger" />
      </Button>
    </div>
  </li>
);
