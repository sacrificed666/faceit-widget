import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import Tabs from "./Tabs";

// Three tabs that keep their own choice
const Sample = () => {
  const [value, setValue] = useState<"a" | "b" | "c">("a");
  return (
    <Tabs
      label="Settings"
      value={value}
      onChange={setValue}
      tabs={[
        { value: "a", label: "First", icon: "list", content: <p>One</p> },
        { value: "b", label: "Second", icon: "droplet", content: <p>Two</p> },
        { value: "c", label: "Third", icon: "clock", content: <p>Three</p> },
      ]}
    />
  );
};

describe("Tabs", () => {
  it("shows the panel of the chosen tab and names it", async () => {
    render(<Sample />);
    expect(screen.getByRole("tabpanel", { name: "First" })).toHaveTextContent("One");
    await userEvent.setup().click(screen.getByRole("tab", { name: "Third" }));
    expect(screen.getByRole("tab", { name: "Third" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "Third" })).toHaveTextContent("Three");
  });

  it("moves with the arrow keys, Home and End", async () => {
    const user = userEvent.setup();
    render(<Sample />);
    screen.getByRole("tab", { name: "First" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Second" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Third" })).toHaveFocus();
    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "First" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Third" })).toHaveAttribute("tabindex", "0");
    await user.keyboard("x");
    expect(screen.getByRole("tab", { name: "Third" })).toHaveFocus();
  });
});
