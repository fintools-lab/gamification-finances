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
import {
  REVIEW_HEADER,
  REVIEW_LIST,
  REVIEW_ROW,
  reviewCell,
} from "@/features/transactions/xlsx-import/components/reviewLayout";
import type {
  ExpenseItemType,
  ReviewExpenseItem,
} from "@/features/transactions/xlsx-import/model/types";
import type { ExpenseRowErrors } from "@/features/transactions/xlsx-import/model/validate";
import { cn } from "@/lib/utils";
import { EXPENSE_TYPES } from "@/types/budget";

interface ExpenseItemsTableProps {
  rows: ReviewExpenseItem[];
  currency: string;
  errors: Record<string, ExpenseRowErrors>;
  // eslint-disable-next-line no-unused-vars
  onEdit: (id: string, patch: Partial<ReviewExpenseItem>) => void;
  // eslint-disable-next-line no-unused-vars
  onDelete: (id: string) => void;
}

/** Fields side by side from `md`: description | amount | type | 🗑 */
const FROM = "md";
const COLS = "md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_9rem_2.5rem]";
const CELL = reviewCell(FROM);

// TODO(i18n)
export const ExpenseItemsTable = ({
  rows,
  currency,
  errors,
  onEdit,
  onDelete,
}: ExpenseItemsTableProps) => {
  if (rows.length === 0) {
    return null;
  }

  return (
    <div>
      <div aria-hidden className={cn(REVIEW_HEADER[FROM], COLS, "gap-x-3")}>
        <span>Description</span>
        <span>Amount</span>
        <span>Type</span>
        <span />
      </div>
      <ul aria-label="Expense items" className={REVIEW_LIST}>
        {rows.map((row) => {
          const e = errors[row._id];
          return (
            <li key={row._id} className={cn(REVIEW_ROW, COLS)}>
              <ReviewField
                label="Description"
                from={FROM}
                error={e?.description}
                className={CELL.name}
              >
                {(a11y) => (
                  <Input
                    {...a11y}
                    value={row.description}
                    onChange={(ev) => onEdit(row._id, { description: ev.target.value })}
                  />
                )}
              </ReviewField>
              <ReviewField label="Amount" from={FROM} error={e?.amount} className={CELL.left2}>
                {(a11y) => (
                  <MoneyInput
                    {...a11y}
                    value={row.amount ?? null}
                    currency={currency}
                    onChange={(v) => onEdit(row._id, { amount: v ?? 0 })}
                  />
                )}
              </ReviewField>
              <ReviewField label="Type" from={FROM} className={CELL.right2}>
                {(a11y) => (
                  <Select
                    value={row.type}
                    onValueChange={(v) => onEdit(row._id, { type: v as ExpenseItemType })}
                  >
                    <SelectTrigger {...a11y}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EXPENSE_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </ReviewField>
              <div className={CELL.remove}>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${row.description || "expense item"}`}
                  onClick={() => onDelete(row._id)}
                >
                  <Trash2 className="text-danger" />
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
