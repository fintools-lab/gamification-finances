/*
 * Layout for the three review lists (expense items, income items,
 * transactions). Below their breakpoint each row stacks its fields with
 * visible labels; from it, a header row + one line per row.
 *
 * Phones (3 columns):            From the breakpoint:
 *   [name .............][🗑]       name | amount | type | … | 🗑
 *   [amount ][type .......]
 *   [ … other fields ......]
 *
 * Class names are literal so Tailwind's scanner keeps them.
 */

export type ReviewFrom = "md" | "lg" | "xl";

/** A row; consumers add their `*:grid-cols-[…]` template. */
export const REVIEW_ROW =
  "grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 py-3";

/** The list draws the dividers between rows. */
export const REVIEW_LIST = "divide-y divide-border border-y border-border";

/** Header row: only where the fields sit side by side. */
export const REVIEW_HEADER: Record<ReviewFrom, string> = {
  md: "hidden pb-2 text-xs font-medium text-muted-foreground md:grid",
  lg: "hidden pb-2 text-xs font-medium text-muted-foreground lg:grid",
  xl: "hidden pb-2 text-xs font-medium text-muted-foreground xl:grid",
};

/** Back to source order on one line from the breakpoint. */
const AUTO: Record<ReviewFrom, string> = {
  md: "md:col-span-1 md:col-start-auto md:row-start-auto",
  lg: "lg:col-span-1 lg:col-start-auto lg:row-start-auto",
  xl: "xl:col-span-1 xl:col-start-auto xl:row-start-auto",
};

/** Phone placements shared by all three lists. */
export const reviewCell = (from: ReviewFrom) => ({
  /** Row 1, the identifying field (description / vendor). */
  name: `col-span-2 col-start-1 row-start-1 ${AUTO[from]}`,
  /** Row 1, last column. */
  remove: `col-start-3 row-start-1 flex justify-end ${AUTO[from]}`,
  /** Row 2, left. */
  left2: `col-start-1 row-start-2 ${AUTO[from]}`,
  /** Row 2, right (spans under the remove button). */
  right2: `col-span-2 col-start-2 row-start-2 ${AUTO[from]}`,
  /** Row 3, left. */
  left3: `col-start-1 row-start-3 ${AUTO[from]}`,
  /** Row 3, right. */
  right3: `col-span-2 col-start-2 row-start-3 ${AUTO[from]}`,
  /** A full-width row (row 3 or 4). */
  full3: `col-span-3 col-start-1 row-start-3 ${AUTO[from]}`,
  full4: `col-span-3 col-start-1 row-start-4 ${AUTO[from]}`,
});
