import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import DashboardPage from "@/pages/dashboard";
import { renderWithProviders } from "@/test/render";
import { api, server } from "@/test/server";

const account = (id: string, name: string, balance: number) => ({
  id,
  userId: "u1",
  name,
  type: "checking",
  balance,
  currency: "MXN",
  isActive: true,
  createdAt: "",
  updatedAt: "",
});

const tx = (id: string, vendor: string, amount: number, type: "income" | "expense") => ({
  id,
  userId: "u1",
  budgetId: null,
  date: "2026-11-10",
  amount,
  vendor,
  category: "",
  type,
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
});

const serveDashboard = () => {
  const requested: string[] = [];
  server.use(
    http.get(api("/auth/me"), () =>
      HttpResponse.json({ success: true, id: "u1", name: "Ana López" }),
    ),
    http.get(api("/users/profile"), () =>
      HttpResponse.json({
        success: true,
        data: { id: "u1", email: "ana@example.com", name: "Ana López" },
      }),
    ),
    http.get(api("/users/stats"), () => new HttpResponse(null, { status: 404 })),
    http.get(api("/accounts"), () =>
      HttpResponse.json({
        success: true,
        data: [
          account("a1", "BBVA", 15000),
          account("a2", "Ahorro", 52000),
          account("a3", "Nu", -3400),
        ],
      }),
    ),
    http.get(api("/transactions/monthly/:year/:month"), ({ params }) => {
      requested.push(`monthly ${params.year}/${params.month}`);
      return HttpResponse.json({
        success: true,
        data: {
          totalIncome: 30000,
          totalExpense: 6000,
          netBalance: 24000,
          incomeCount: 1,
          expenseCount: 2,
        },
      });
    }),
    http.get(api("/budgets"), ({ request }) => {
      requested.push(`budgets ${new URL(request.url).search}`);
      // No totalExpense/totalIncome: the card must compute them from the items.
      return HttpResponse.json({
        success: true,
        data: [
          {
            id: "b-nov",
            userId: "u1",
            year: 2026,
            month: 10,
            incomeItems: [
              { id: "i", description: "Salary", amount: 30000, type: "Transfer", accountId: "a1" },
            ],
            expenseItems: [{ id: "e", description: "Rent", amount: 15000, type: "Fixed" }],
            createdAt: "",
            updatedAt: "",
          },
        ],
      });
    }),
    http.get(api("/transactions"), () =>
      HttpResponse.json({
        success: true,
        data: [tx("t1", "Spotify", 179, "expense"), tx("t2", "Nómina", 30000, "income")],
        pagination: { page: 1, pages: 1, total: 2, limit: 5 },
      }),
    ),
  );
  return requested;
};

describe("Dashboard page", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 10, 15)); // Nov 15, 2026
  });
  afterEach(() => vi.useRealTimers());

  it("greets the user and loads this month's figures", async () => {
    const requested = serveDashboard();
    renderWithProviders(<DashboardPage />);

    expect(await screen.findByRole("heading", { name: /Hi, Ana/ })).toBeInTheDocument();
    expect(await screen.findByText("Total Balance")).toBeInTheDocument();
    // Monthly summary uses a 1-based month in the URL; budgets a 0-based one.
    expect(requested).toContain("monthly 2026/11");
    expect(requested).toContain("budgets ?year=2026&month=10");
  });

  it("shows budget usage from the items even when the API sends no totals", async () => {
    serveDashboard();
    renderWithProviders(<DashboardPage />);

    expect(await screen.findByText("Expenses used")).toBeInTheDocument();
    expect(screen.queryByText(/has no expense items yet/)).not.toBeInTheDocument();
    // 6,000 spent of 15,000 planned → 9,000 (60%) remaining.
    expect(screen.getByText(/remaining \(60%\)/)).toBeInTheDocument();
    const viewLinks = screen
      .getAllByRole("link", { name: /View/ })
      .map((l) => l.getAttribute("href"));
    expect(viewLinks).toEqual(["/budget/b-nov", "/accounts"]);
  });

  it("lists accounts by balance and the recent transactions", async () => {
    serveDashboard();
    renderWithProviders(<DashboardPage />);

    expect(await screen.findByText("Top 3 by balance")).toBeInTheDocument();
    const names = ["Ahorro", "BBVA", "Nu"].map((n) => screen.getByText(n));
    for (let i = 1; i < names.length; i++) {
      expect(
        names[i - 1].compareDocumentPosition(names[i]) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }

    const spotify = (await screen.findByText("Spotify")).closest("button");
    expect(spotify).not.toBeNull();
    expect(within(spotify as HTMLElement).getByLabelText(/179/)).toBeInTheDocument();
  });
});
