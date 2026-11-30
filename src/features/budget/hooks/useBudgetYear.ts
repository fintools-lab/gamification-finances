import { useSearchParams } from "react-router";

const MIN_YEAR = 2000;
const MAX_YEAR = 2100;

const parseYear = (raw: string | null, fallback: number): number => {
  const year = Number(raw);
  return Number.isInteger(year) && year >= MIN_YEAR && year <= MAX_YEAR ? year : fallback;
};

/**
 * The year shown on the budget calendar, kept in `?year=` so it survives a
 * reload and can be shared. Defaults to the current year.
 */
export const useBudgetYear = () => {
  const [params, setParams] = useSearchParams();
  const year = parseYear(params.get("year"), new Date().getFullYear());

  const setYear = (next: number) =>
    setParams(
      (prev) => {
        const updated = new URLSearchParams(prev);
        updated.set("year", String(next));
        return updated;
      },
      { replace: true },
    );

  return { year, setYear };
};
