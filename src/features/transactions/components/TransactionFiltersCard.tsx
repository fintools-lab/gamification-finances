import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useId, useState } from "react";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { TransactionListFilters } from "@/features/transactions/components/TransactionListFilters";
import {
  countActiveFilters,
  type TransactionListFilterValues,
} from "@/features/transactions/model/list-filters";
import { cn } from "@/lib/utils";
import type { Budget } from "@/types/budget";

export interface TransactionFiltersCardProps {
  value: TransactionListFilterValues;
  budgets: Budget[];
  // eslint-disable-next-line no-unused-vars
  onChange: (next: TransactionListFilterValues) => void;
  onReset: () => void;
}

// TODO(i18n)
/**
 * The filter form in a card. On phones it starts collapsed behind a toggle
 * that shows how many filters are on, so the list isn't pushed a screen down.
 * From `md` up it's always open.
 */
export const TransactionFiltersCard = (props: TransactionFiltersCardProps) => {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const active = countActiveFilters(props.value);

  return (
    <Card>
      {/* Phones: one toggle row. */}
      <Button
        variant="ghost"
        className="h-14 w-full justify-between rounded-lg px-4 md:hidden"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="flex items-center gap-2 font-semibold">
          <SlidersHorizontal aria-hidden="true" />
          Filters
          {active > 0 && (
            <span className="rounded-full bg-primary/15 px-2 text-xs text-primary tabular-nums">
              {active} on
            </span>
          )}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn("transition-transform duration-fast ease-standard", open && "rotate-180")}
        />
      </Button>

      <div id={panelId} className={cn(open ? "block" : "hidden", "md:block")}>
        <CardHeader className="hidden md:flex">
          <CardTitle>Filters</CardTitle>
          <CardDescription>Narrow down the list by budget, type, or date range.</CardDescription>
        </CardHeader>
        <CardContent className="px-4 pt-0 sm:px-6 md:pt-0">
          <TransactionListFilters {...props} />
        </CardContent>
      </div>
    </Card>
  );
};
