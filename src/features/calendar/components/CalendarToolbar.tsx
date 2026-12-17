import { CalendarClock, ChevronLeft, ChevronRight, Receipt } from "lucide-react";

import { Button } from "@/components/ui";
import { type CalendarMonth, monthLabel } from "@/features/calendar/model/month-grid";

export interface CalendarToolbarProps {
  month: CalendarMonth;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
}

// TODO(i18n)
/** Month navigation (previous / next / today) and the expected-vs-actual legend. */
export const CalendarToolbar = ({ month, onPrevious, onNext, onToday }: CalendarToolbarProps) => (
  <div className="flex flex-wrap items-center gap-x-inline gap-y-2">
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="icon" aria-label="Previous month" onClick={onPrevious}>
        <ChevronLeft aria-hidden="true" />
      </Button>
      <h2 aria-live="polite" className="min-w-36 text-center text-lg font-semibold">
        {monthLabel(month)}
      </h2>
      <Button variant="ghost" size="icon" aria-label="Next month" onClick={onNext}>
        <ChevronRight aria-hidden="true" />
      </Button>
    </div>
    <Button variant="outline" size="sm" onClick={onToday}>
      Today
    </Button>
    <ul className="flex items-center gap-3 text-xs text-muted-foreground sm:ml-auto">
      <li className="flex items-center gap-1.5">
        <span className="flex items-center gap-1 rounded-sm border border-dashed border-border px-1.5 py-0.5">
          <CalendarClock className="h-3 w-3" aria-hidden="true" />
          Expected
        </span>
      </li>
      <li className="flex items-center gap-1.5">
        <span className="flex items-center gap-1 rounded-sm bg-muted px-1.5 py-0.5">
          <Receipt className="h-3 w-3" aria-hidden="true" />
          Transaction
        </span>
      </li>
    </ul>
  </div>
);
