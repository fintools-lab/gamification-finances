export interface MonthHeadingProps {
  /** Month name, e.g. "May". */
  name: string;
  isCurrent: boolean;
}

// TODO(i18n)
/** Month name + "This month" tag, used by both tile kinds. */
export const MonthHeading = ({ name, isCurrent }: MonthHeadingProps) => (
  <div className="flex items-center justify-between gap-2">
    <span className="font-semibold text-foreground">{name}</span>
    {isCurrent && (
      <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
        This month
      </span>
    )}
  </div>
);
