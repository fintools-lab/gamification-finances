import { reviewCell } from "@/features/transactions/xlsx-import/components/reviewLayout";

/** Transactions review: fields side by side from `xl` (6 fields need the width). */
export const TX_REVIEW_FROM = "xl";

/** date | vendor | amount | type | description | source | 🗑 */
export const TX_REVIEW_COLS =
  "xl:grid-cols-[9.5rem_minmax(0,1.5fr)_9rem_7.5rem_minmax(0,1fr)_6rem_2.5rem]";

/**
 * Phones: [vendor ......][🗑] / [date][amount ...] / [type][source ...] /
 * [description .........]. Source order (date first) from `xl`.
 */
export const TX_REVIEW_CELL = (() => {
  const c = reviewCell(TX_REVIEW_FROM);
  return {
    vendor: c.name,
    remove: c.remove,
    date: c.left2,
    amount: c.right2,
    type: c.left3,
    source: c.right3,
    description: c.full4,
  };
})();
