import { type ReactNode, useId } from "react";

import { FieldError } from "@/components/ui";
import type { ReviewFrom } from "@/features/transactions/xlsx-import/components/reviewLayout";
import { cn } from "@/lib/utils";

// Literal so Tailwind keeps them: the visible label hides where the header row shows.
const LABEL_HIDDEN_FROM: Record<ReviewFrom, string> = {
  md: "md:sr-only",
  lg: "lg:sr-only",
  xl: "xl:sr-only",
};

export interface ReviewFieldA11y {
  "aria-labelledby": string;
  "aria-describedby"?: string;
  "aria-invalid": "true" | "false";
}

export interface ReviewFieldProps {
  label: string;
  /** Breakpoint where the list shows its header row (the label goes sr-only). */
  from: ReviewFrom;
  error?: string;
  className?: string;
  /** Spread the a11y props onto the control: it's named by the label, described by the error. */
  // eslint-disable-next-line no-unused-vars
  children: (a11y: ReviewFieldA11y) => ReactNode;
}

/**
 * One editable cell of a review row. The label is visible while fields
 * stack (phones) and screen-reader-only once the header row shows, so the
 * control always has an accessible name — table headers never gave it one.
 */
export const ReviewField = ({ label, from, error, className, children }: ReviewFieldProps) => {
  const id = useId();
  const labelId = `${id}-label`;
  const errorId = `${id}-error`;

  return (
    <div className={cn("min-w-0 space-y-1", className)}>
      <span
        id={labelId}
        className={cn("block text-xs font-medium text-muted-foreground", LABEL_HIDDEN_FROM[from])}
      >
        {label}
      </span>
      {children({
        "aria-labelledby": labelId,
        "aria-invalid": error ? "true" : "false",
        ...(error ? { "aria-describedby": errorId } : {}),
      })}
      <FieldError id={errorId} message={error} />
    </div>
  );
};
