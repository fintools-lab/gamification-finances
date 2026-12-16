import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { DatePicker, Label } from "@/components/ui";

const Field = ({ initial, clearable }: { initial: string; clearable?: boolean }) => {
  const [day, setDay] = useState(initial);
  return (
    <>
      <Label htmlFor="when">When</Label>
      <DatePicker id="when" value={day} onChange={setDay} clearable={clearable} />
      <output>{day || "empty"}</output>
    </>
  );
};

describe("DatePicker", () => {
  it("shows the day, opens on its month and picks a new day", async () => {
    const user = userEvent.setup();
    render(<Field initial="2026-03-03" />);

    const trigger = screen.getByRole("button", { name: "When" });
    expect(trigger).toHaveAccessibleDescription("Mar 3, 2026");

    await user.click(trigger);
    expect(screen.getByText("March 2026")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /March 17th, 2026/ }));

    expect(screen.getByRole("status")).toHaveTextContent("2026-03-17");
    expect(trigger).toHaveAccessibleDescription("Mar 17, 2026");
    expect(screen.queryByText("March 2026")).not.toBeInTheDocument();
  });

  it("moves with the keyboard", async () => {
    const user = userEvent.setup();
    render(<Field initial="2026-03-31" />);

    await user.click(screen.getByRole("button", { name: "When" }));
    await user.keyboard("{ArrowRight}{Enter}"); // focus starts on the chosen day

    expect(screen.getByRole("status")).toHaveTextContent("2026-04-01");
  });

  it("can be cleared when clearable", async () => {
    const user = userEvent.setup();
    render(<Field initial="2026-03-03" clearable />);

    await user.click(screen.getByRole("button", { name: "When" }));
    await user.click(screen.getByRole("button", { name: "Clear" }));

    expect(screen.getByRole("status")).toHaveTextContent("empty");
    expect(screen.getByRole("button", { name: "When" })).toHaveAccessibleDescription("Pick a date");
  });
});
