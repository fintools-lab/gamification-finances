import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TransactionFiltersCard } from "@/features/transactions/components/TransactionFiltersCard";
import { DEFAULT_FILTERS } from "@/features/transactions/model/list-filters";

const renderCard = (value = DEFAULT_FILTERS) =>
  render(
    <TransactionFiltersCard value={value} budgets={[]} onChange={vi.fn()} onReset={vi.fn()} />,
  );

describe("TransactionFiltersCard (phone toggle)", () => {
  it("starts collapsed and opens the form it controls", async () => {
    const user = userEvent.setup();
    renderCard();

    const toggle = screen.getByRole("button", { name: /filters/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    const panel = document.getElementById(toggle.getAttribute("aria-controls") ?? "");
    // `hidden md:block`: hidden on phones, always shown from md (CSS).
    expect(panel).toHaveClass("hidden", "md:block");

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(panel).toHaveClass("block");
    expect(panel).not.toHaveClass("hidden");
  });

  it("shows how many filters are on while collapsed", () => {
    renderCard({ ...DEFAULT_FILTERS, type: "expense", startDate: "2026-11-01" });

    expect(screen.getByRole("button", { name: /filters\s*2 on/i })).toBeInTheDocument();
  });

  it("shows no count when nothing is filtered", () => {
    renderCard();

    expect(screen.queryByText(/ on$/)).not.toBeInTheDocument();
  });
});
