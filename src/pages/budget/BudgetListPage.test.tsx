import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { Route, Routes, useLocation, useParams } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import BudgetListPage from "@/pages/budget";
import { renderWithProviders } from "@/test/render";
import { api, server } from "@/test/server";
import type { Budget } from "@/types/budget";

const budget = (id: string, year: number, month: number): Budget => ({
  id,
  userId: "u1",
  year,
  month,
  incomeItems: [
    { id: `${id}-i`, description: "Salary", amount: 30000, type: "Transfer", accountId: "a1" },
  ],
  expenseItems: [{ id: `${id}-e`, description: "Rent", amount: 9000, type: "Fixed" }],
  createdAt: "",
  updatedAt: "",
});

const listReturns = (budgets: Budget[]) =>
  http.get(api("/budgets"), () => HttpResponse.json({ success: true, data: budgets }));

const BudgetDetailStub = () => <p>Budget {useParams().id}</p>;
const YearProbe = () => <p data-testid="search">{useLocation().search}</p>;

/** The list page plus the detail route it navigates to. */
const renderPage = (url = "/budget?year=2026") =>
  renderWithProviders(
    <Routes>
      <Route
        path="/budget"
        element={
          <>
            <BudgetListPage />
            <YearProbe />
          </>
        }
      />
      <Route path="/budget/:id" element={<BudgetDetailStub />} />
    </Routes>,
    { url },
  );

const monthTiles = async () =>
  within(await screen.findByRole("list", { name: /by month$/ })).getAllByRole("listitem");

describe("Budget list page (year calendar)", () => {
  // "Today" is May 15, 2026. Only Date is faked, so user-event timers still run.
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 4, 15));
  });
  afterEach(() => vi.useRealTimers());

  it("shows the 12 months; planned ones open their budget, this month is marked", async () => {
    server.use(listReturns([budget("mar", 2026, 2), budget("may", 2026, 4)]));
    const { user } = renderPage();

    expect(await monthTiles()).toHaveLength(12);
    expect(screen.getByRole("link", { name: "Open March 2026 budget" })).toHaveAttribute(
      "href",
      "/budget/mar",
    );
    const may = screen.getByRole("link", { name: "Open May 2026 budget" });
    expect(may).toHaveAttribute("aria-current", "date");
    expect(within(may).getByText("This month")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Plan January 2026" })).toBeInTheDocument();

    await user.click(may);
    expect(await screen.findByText("Budget may")).toBeInTheDocument();
  });

  it("plans an empty month in one click and opens it", async () => {
    let posted: unknown;
    server.use(
      listReturns([]),
      http.post(api("/budgets"), async ({ request }) => {
        posted = await request.json();
        return HttpResponse.json(
          { success: true, data: { ...budget("new", 2026, 5), incomeItems: [], expenseItems: [] } },
          { status: 201 },
        );
      }),
    );
    const { user } = renderPage();

    await user.click(await screen.findByRole("button", { name: "Plan June 2026" }));

    expect(await screen.findByText("Budget new")).toBeInTheDocument();
    expect(posted).toEqual({ year: 2026, month: 5 });
  });

  it("offers to copy the month before (December into January) and duplicates it", async () => {
    let posted: unknown;
    server.use(
      listReturns([budget("dec", 2025, 11)]),
      http.post(api("/budgets/dec/duplicate"), async ({ request }) => {
        posted = await request.json();
        return HttpResponse.json({ success: true, data: budget("jan", 2026, 0) }, { status: 201 });
      }),
    );
    const { user } = renderPage();

    await monthTiles();
    // Only January follows a planned month.
    expect(screen.getAllByRole("button", { name: /^Copy / })).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Copy December 2025 into January 2026" }));
    const dialog = screen.getByRole("dialog", { name: "Duplicate budget" });
    await user.click(within(dialog).getByRole("button", { name: "Duplicate" }));

    expect(await screen.findByText("Budget jan")).toBeInTheDocument();
    expect(posted).toEqual({ year: 2026, month: 0 });
  });

  it("moves between years and keeps the year in the URL", async () => {
    server.use(listReturns([budget("dec", 2025, 11)]));
    const { user } = renderPage();

    await user.click(await screen.findByRole("button", { name: "Previous year" }));

    expect(screen.getByRole("heading", { name: "2025" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open December 2025 budget" })).toBeInTheDocument();
    expect(screen.getByTestId("search")).toHaveTextContent("?year=2025");
  });

  it("defaults to the current year without ?year", async () => {
    server.use(listReturns([]));
    renderPage("/budget");

    expect(await screen.findByRole("heading", { name: "2026" })).toBeInTheDocument();
  });

  it("explains a taken month when planning one that already exists", async () => {
    server.use(
      listReturns([]),
      http.post(api("/budgets"), () =>
        HttpResponse.json(
          {
            success: false,
            message: "Budget for 2026-5 already exists",
            errorCode: "BUDGET_ALREADY_EXISTS",
          },
          { status: 409 },
        ),
      ),
    );
    const { user } = renderPage();

    await user.click(await screen.findByRole("button", { name: "Plan May 2026" }));

    expect((await screen.findAllByText("Couldn't create budget"))[0]).toBeInTheDocument();
    expect(screen.getAllByText("There's already a budget for that month.")[0]).toBeInTheDocument();
    // Nothing navigated: still on the calendar.
    expect(screen.getByRole("button", { name: "Plan May 2026" })).toBeEnabled();
  });
});
