import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BentoItem } from "@/components/ui";

const classesOf = (props: Parameters<typeof BentoItem>[0]) => {
  render(<BentoItem {...props}>tile</BentoItem>);
  return screen.getByText("tile").className.split(" ");
};

describe("BentoItem", () => {
  it("takes its span from md by default", () => {
    expect(classesOf({ span: 4 })).toEqual(["md:col-span-4"]);
  });

  it("stays full width until `from`, then takes its span", () => {
    expect(classesOf({ span: 4, from: "xl" })).toEqual(["md:col-span-12", "xl:col-span-4"]);
  });

  it("keeps caller classes", () => {
    expect(classesOf({ span: 8, from: "lg", className: "h-full" })).toContain("h-full");
  });
});
