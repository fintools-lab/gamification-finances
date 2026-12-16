import { ChevronLeft, ChevronRight } from "lucide-react";
import * as React from "react";
import { DayPicker } from "react-day-picker";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

/**
 * Calendar — a month grid (react-day-picker) styled with the design tokens.
 * Arrow keys move between days, PageUp/PageDown between months. Days are
 * 40px touch targets. Prefer `<DatePicker>` for form fields.
 */
export const Calendar = ({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) => (
  <DayPicker
    showOutsideDays={showOutsideDays}
    className={cn("p-1", className)}
    classNames={{
      months: "relative flex flex-col gap-4",
      month: "space-y-3",
      month_caption: "flex h-9 items-center justify-center",
      caption_label: "text-sm font-medium",
      nav: "absolute inset-x-0 top-0 flex items-center justify-between",
      button_previous: cn(buttonVariants({ variant: "ghost", size: "icon" }), "z-10"),
      button_next: cn(buttonVariants({ variant: "ghost", size: "icon" }), "z-10"),
      month_grid: "w-full border-collapse",
      weekdays: "flex",
      weekday: "w-10 text-xs font-normal text-muted-foreground",
      week: "mt-1 flex w-full",
      day: "h-10 w-10 p-0 text-center text-sm",
      day_button:
        "h-10 w-10 rounded-md tabular-nums transition-colors duration-fast ease-standard hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      selected:
        "[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary",
      today: "[&>button]:font-semibold [&>button]:underline [&>button]:underline-offset-4",
      outside: "text-muted-foreground opacity-50",
      disabled: "text-muted-foreground opacity-50",
      hidden: "invisible",
      ...classNames,
    }}
    components={{
      Chevron: ({ orientation }) =>
        orientation === "left" ? (
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        ) : (
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        ),
    }}
    {...props}
  />
);
