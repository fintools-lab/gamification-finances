import { CalendarDays } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDay, parseDay, toDay } from "@/lib/dates";
import { cn } from "@/lib/utils";

export interface DatePickerProps {
  /** Calendar day as `yyyy-mm-dd`, or "" for none. */
  value: string;
  // eslint-disable-next-line no-unused-vars
  onChange: (day: string) => void;
  /** Pair with `<Label htmlFor>` — the label names the trigger button. */
  id?: string;
  placeholder?: string;
  /** Adds a "Clear" button that sets the value to "". */
  clearable?: boolean;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

/**
 * DatePicker — a field-styled button that opens a `<Calendar>` in a popover.
 * Holds the value as a `yyyy-mm-dd` local day (no timezone shift). Works with
 * react-hook-form via `Controller`. Screen readers hear the label, then the
 * chosen day.
 */
export const DatePicker = ({
  value,
  onChange,
  id,
  placeholder = "Pick a date",
  clearable = false,
  disabled,
  className,
  "aria-describedby": describedBy,
  ...aria
}: DatePickerProps) => {
  const [open, setOpen] = React.useState(false);
  const valueId = React.useId();
  const selected = parseDay(value) ?? undefined;

  const handleSelect = (date: Date | undefined) => {
    if (date) onChange(toDay(date));
    setOpen(false);
  };

  const handleClear = () => {
    onChange("");
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          aria-describedby={[valueId, describedBy].filter(Boolean).join(" ")}
          {...aria}
          className={cn(
            "h-10 w-full justify-start px-3 font-normal tabular-nums",
            !selected && "text-muted-foreground",
            aria["aria-invalid"] && "border-danger",
            className,
          )}
        >
          <CalendarDays aria-hidden="true" />
          <span id={valueId}>{selected ? formatDay(value) : placeholder}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-3">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          onSelect={handleSelect}
          autoFocus
        />
        {clearable && value !== "" && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-2 w-full"
            onClick={handleClear}
          >
            Clear
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
};
