import { useSearchParams } from "react-router";

import { PageHeader } from "@/components/ui";
import {
  type CalendarMonth,
  CalendarView,
  monthOf,
  parseMonthParam,
  toMonthParam,
} from "@/features/calendar";

// TODO(i18n)
/** `/calendar?month=yyyy-mm` — the month lives in the URL so it survives reloads. */
const CalendarPage = () => {
  const [params, setParams] = useSearchParams();
  const month = parseMonthParam(params.get("month")) ?? monthOf(new Date());

  const handleMonthChange = (next: CalendarMonth) =>
    setParams(
      (prev) => {
        const updated = new URLSearchParams(prev);
        updated.set("month", toMonthParam(next));
        return updated;
      },
      { replace: true },
    );

  return (
    <div className="space-y-stack">
      <PageHeader
        title="Calendar"
        description="What you expect and what actually happened, day by day."
      />
      <CalendarView month={month} onMonthChange={handleMonthChange} />
    </div>
  );
};

export default CalendarPage;
