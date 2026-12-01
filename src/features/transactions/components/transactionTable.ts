import type { InlineSelectOption } from "@/components/ui";

export type TxOption = InlineSelectOption;

export const TX_TYPE_OPTIONS: readonly TxOption[] = [
  { value: "expense", label: "Expense" },
  { value: "income", label: "Income" },
];

export const NO_ACCOUNTS_MESSAGE = "No accounts yet. Create one on the Accounts page.";

/**
 * Grid shared by the header, the rows and the "+ New" row so columns line up.
 *
 * Phones, 3 lines:              md–xl, 2 lines:
 *   [vendor ..........][⤢ 🗑]     [vendor ...........][date ...][⤢ 🗑]
 *   [date ....][..... amount]     [type ....][account .][.... amount]
 *   [type ....][account ....]
 *
 * xl and up, one table row: date | vendor | type | account | amount | ⋯
 * The table needs ~900px, which it only gets from `xl` next to the sidebar.
 * Display (`grid` / `hidden xl:grid`) is set by each consumer.
 */
export const TX_GRID =
  "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-x-2 gap-y-1 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] xl:grid-cols-[8.5rem_minmax(0,2fr)_7rem_minmax(0,1fr)_minmax(0,1fr)_5rem] xl:items-center";

/** Cells are placed explicitly below xl (see TX_GRID); source order from xl. */
const AUTO_FROM_XL = "xl:col-span-1 xl:col-start-auto xl:row-start-auto";

export const TX_CELL = {
  vendor: `col-span-2 col-start-1 row-start-1 ${AUTO_FROM_XL}`,
  date: `col-start-1 row-start-2 md:col-start-3 md:row-start-1 ${AUTO_FROM_XL}`,
  actions: `col-start-3 row-start-1 flex justify-end gap-1 md:col-start-4 ${AUTO_FROM_XL}`,
  type: `col-start-1 row-start-3 md:row-start-2 ${AUTO_FROM_XL}`,
  account: `col-span-2 col-start-2 row-start-3 md:col-span-1 md:row-start-2 ${AUTO_FROM_XL}`,
  amount: `col-span-2 col-start-2 row-start-2 md:col-start-3 ${AUTO_FROM_XL}`,
} as const;

/** A divided list item; the list draws the dividers (no card inside a card). */
export const TX_ROW_SURFACE = "py-2 xl:py-1";
