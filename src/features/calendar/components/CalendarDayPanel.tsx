import { CalendarPlus } from "lucide-react";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Money,
} from "@/components/ui";
import { BUDGET_CURRENCY } from "@/features/budget";
import { CalendarDayList } from "@/features/calendar/components/CalendarDayList";
import { type CalendarItem, netOf } from "@/features/calendar/model/calendar-items";
import { formatDay } from "@/lib/dates";

export interface CalendarDayPanelProps {
  day: string;
  items: CalendarItem[];
  // eslint-disable-next-line no-unused-vars
  onOpen: (item: CalendarItem) => void;
  onAddEvent: () => void;
}

// TODO(i18n)
/** The selected day's items, with its net and "add expected event" on that date. */
export const CalendarDayPanel = ({ day, items, onOpen, onAddEvent }: CalendarDayPanelProps) => (
  <Card role="region" aria-labelledby="calendar-day-title">
    <CardHeader className="space-y-1 px-4 sm:px-6">
      <CardTitle id="calendar-day-title">{formatDay(day)}</CardTitle>
      <CardDescription className="flex items-baseline gap-2">
        Net for the day
        <Money value={netOf(items)} currency={BUDGET_CURRENCY} tone="auto" signed size="sm" />
      </CardDescription>
    </CardHeader>
    <CardContent className="space-y-4 px-4 sm:px-6">
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing expected or recorded on this day.</p>
      ) : (
        <CalendarDayList items={items} label={`Items on ${formatDay(day)}`} onOpen={onOpen} />
      )}
      <Button variant="outline" className="w-full" onClick={onAddEvent}>
        <CalendarPlus aria-hidden="true" />
        Add expected event
      </Button>
    </CardContent>
  </Card>
);
