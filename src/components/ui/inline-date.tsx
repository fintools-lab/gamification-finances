import { inlineCellVariants } from "@/components/ui/inline-cell";
import { Input } from "@/components/ui/input";
import { useInlineEdit } from "@/components/ui/use-inline-edit";
import { formatDay } from "@/lib/dates";
import { cn } from "@/lib/utils";

export interface InlineDateProps {
  /** Calendar day as `yyyy-mm-dd`. */
  value: string;
  /** Column name for screen readers, e.g. "Date". */
  label: string;
  // eslint-disable-next-line no-unused-vars
  onCommit: (value: string) => Promise<void> | void;
  className?: string;
}

/**
 * InlineDate — Notion-style date cell. Shows a short date; click turns it into
 * a native date input. Enter or blur saves, Escape cancels.
 */
export const InlineDate = ({ value, label, onCommit, className }: InlineDateProps) => {
  const edit = useInlineEdit({
    value,
    onCommit,
    isValid: (next: string) => next !== "",
  });

  if (edit.isEditing) {
    return (
      <Input
        {...edit.editorProps}
        type="date"
        aria-label={label}
        value={edit.draft}
        onChange={(event) => edit.setDraft(event.target.value)}
        className={cn("h-10", className)}
      />
    );
  }

  return (
    <button
      ref={edit.displayRef}
      type="button"
      onClick={edit.startEdit}
      className={cn(inlineCellVariants(), "tabular-nums", className)}
    >
      <span className="sr-only">{label}: </span>
      <span className="truncate">{formatDay(edit.shown)}</span>
    </button>
  );
};
