import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { PlannedEvent } from "@/api/generated/models";
import CalendarPage from "@/pages/calendar";
import { renderWithProviders } from "@/test/render";
import { api, server } from "@/test/server";
import type { Transaction } from "@/types/api";

const plannedEvent = (overrides: Partial<PlannedEvent> = {}): PlannedEvent => ({
  id: "ev1",
  title: "Aguinaldo",
  type: "income",
  amount: 15000,
  date: "2026-12-20",
  repeat: "none",
  note: null,
  createdAt: "",
  updatedAt: "",
  ...overrides,
});

const transaction = (overrides: Partial<Transaction> = {}): Transaction => ({
  id: "t1",
  userId: "u1",
  budgetId: null,
  date: "2026-12-20T00:00:00.000Z",
  amount: 500,
  vendor: "Oxxo",
  category: "",
  type: "expense",
  owner: "",
  accountId: "a1",
  description: null,
  incomeItemId: null,
  expenseItemId: null,
  isInstallment: false,
  installmentCurrent: null,
  installmentTotal: null,
  installmentOriginal: null,
  createdAt: "",
  updatedAt: "",
  ...overrides,
});

const EVENTS = [
  plannedEvent(),
  // Yearly since 2024: shows up on Dec 3 every year.
  plannedEvent({
    id: "ev2",
    title: "Mom's birthday",
    type: "expense",
    amount: 1500,
    date: "2024-12-03",
    repeat: "yearly",
  }),
];

/** Records each transactions request's query so tests can check the date range. */
let txQueries: URLSearchParams[] = [];

const setup = (events: PlannedEvent[] = EVENTS, transactions = [transaction()]) =>
  server.use(
    http.get(api("/planned-events"), () => HttpResponse.json({ success: true, data: events })),
    http.get(api("/transactions"), ({ request }) => {
      const query = new URL(request.url).searchParams;
      txQueries.push(query);
      const inRange = query.get("startDate")?.startsWith("2026-12") ? transactions : [];
      return HttpResponse.json({
        success: true,
        data: inRange,
        pagination: { page: 1, limit: 100, total: inRange.length, pages: 1 },
      });
    }),
    http.get(api("/budgets"), () => HttpResponse.json({ success: true, data: [] })),
    http.get(api("/accounts"), () => HttpResponse.json({ success: true, data: [] })),
  );

const SearchProbe = () => <p data-testid="search">{useLocation().search}</p>;

const renderPage = (url = "/calendar") =>
  renderWithProviders(
    <>
      <CalendarPage />
      <SearchProbe />
    </>,
    { url },
  );

/** The tablet+ month grid (jsdom has no CSS, so the phone agenda renders too). */
const grid = async () => screen.findByRole("group", { name: /calendar$/ });
const dayCell = async (name: RegExp) => within(await grid()).getByRole("button", { name });

describe("Calendar page", () => {
  // "Today" is Dec 15, 2026. Only Date is faked, so user-event timers still run.
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 15));
    txQueries = [];
  });
  afterEach(() => vi.useRealTimers());

  it("shows this month's expected and actual items per day, with totals", async () => {
    setup();
    renderPage();

    expect(await screen.findByRole("heading", { name: "Calendar" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "December 2026" })).toBeInTheDocument();

    const dec20 = await dayCell(/Sunday, December 20, 2 items/);
    expect(within(dec20).getByText("Aguinaldo")).toBeInTheDocument();
    expect(within(dec20).getByText("Oxxo")).toBeInTheDocument();
    // Yearly event expanded into 2026.
    expect(within(await dayCell(/December 3, 1 item/)).getByText("Mom's birthday")).toBeVisible();
    expect(within(await grid()).getByRole("button", { name: /December 15$/ })).toHaveAttribute(
      "aria-current",
      "date",
    );

    expect(screen.getByText("Expected in").closest("div")?.parentElement).toHaveTextContent(
      "15,000",
    );
    expect(screen.getByText("Actual out").closest("div")?.parentElement).toHaveTextContent("500");

    // Transactions are asked for this month only.
    expect(txQueries[0].get("startDate")).toBe("2026-12-01");
    expect(txQueries[0].get("endDate")).toBe("2026-12-31T23:59:59.999Z");
    expect(txQueries[0].get("limit")).toBe("100");
  });

  it("moves between months and back to today, keeping the month in the URL", async () => {
    setup();
    const { user } = renderPage();
    await screen.findByRole("heading", { name: "December 2026" });

    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(await screen.findByRole("heading", { name: "January 2027" })).toBeInTheDocument();
    expect(screen.getByTestId("search")).toHaveTextContent("?month=2027-01");
    // Aguinaldo isn't yearly; nothing in January.
    expect(await screen.findByText("Nothing in January 2027")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Today" }));
    expect(await screen.findByRole("heading", { name: "December 2026" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Previous month" }));
    expect(await screen.findByRole("heading", { name: "November 2026" })).toBeInTheDocument();
    expect(screen.getByTestId("search")).toHaveTextContent("?month=2026-11");
  });

  it("opens the month from the URL", async () => {
    setup();
    renderPage("/calendar?month=2024-12");
    expect(await screen.findByRole("heading", { name: "December 2024" })).toBeInTheDocument();
    expect(within(await dayCell(/December 3, 1 item/)).getByText("Mom's birthday")).toBeVisible();
  });

  it("selecting a day lists its items; a planned event opens its edit form", async () => {
    setup();
    const { user } = renderPage();

    await user.click(await dayCell(/December 20, 2 items/));
    const panel = screen.getByRole("region", { name: "Dec 20, 2026" });
    expect(
      within(within(panel).getByRole("list"))
        .getAllByRole("button")
        .map((b) => b.getAttribute("aria-label")),
    ).toEqual(["Edit Aguinaldo (expected)", "Edit Oxxo (transaction)"]);

    await user.click(within(panel).getByRole("button", { name: "Edit Aguinaldo (expected)" }));
    const dialog = screen.getByRole("dialog", { name: "Edit expected event" });
    expect(within(dialog).getByLabelText("What")).toHaveValue("Aguinaldo");
  });

  it("a transaction opens the transaction form", async () => {
    setup();
    const { user } = renderPage();

    await user.click(await dayCell(/December 20, 2 items/));
    const panel = screen.getByRole("region", { name: "Dec 20, 2026" });
    await user.click(within(panel).getByRole("button", { name: "Edit Oxxo (transaction)" }));
    expect(screen.getByRole("dialog", { name: "Edit Transaction" })).toBeInTheDocument();
  });

  it("adds a planned event on the selected day", async () => {
    let posted: unknown;
    setup();
    server.use(
      http.post(api("/planned-events"), async ({ request }) => {
        posted = await request.json();
        return HttpResponse.json(
          { success: true, data: plannedEvent({ id: "new" }) },
          { status: 201 },
        );
      }),
    );
    const { user } = renderPage();

    await user.click(await dayCell(/December 24/));
    const panel = screen.getByRole("region", { name: "Dec 24, 2026" });
    await user.click(within(panel).getByRole("button", { name: "Add expected event" }));
    const dialog = screen.getByRole("dialog", { name: "Add expected event" });
    expect(within(dialog).getByRole("button", { name: "Date" })).toHaveAccessibleDescription(
      "Dec 24, 2026",
    );
    await user.type(within(dialog).getByLabelText("What"), "Cena de Nochebuena");
    await user.type(within(dialog).getByLabelText("Amount"), "2000");
    await user.click(within(dialog).getByRole("button", { name: "Add event" }));

    await vi.waitFor(() =>
      expect(posted).toMatchObject({
        title: "Cena de Nochebuena",
        type: "expense",
        amount: 2000,
        date: "2026-12-24",
      }),
    );
  });

  it("still shows expected events when transactions fail, with a retry", async () => {
    setup();
    server.use(http.get(api("/transactions"), () => new HttpResponse(null, { status: 503 })));
    renderPage();

    const alert = await screen.findByRole("alert");
    expect(within(alert).getByText("Couldn't load transactions")).toBeInTheDocument();
    expect(within(alert).getByRole("button", { name: /try again/i })).toBeInTheDocument();
    expect(within(await dayCell(/December 20, 1 item/)).getByText("Aguinaldo")).toBeVisible();
  });
});
