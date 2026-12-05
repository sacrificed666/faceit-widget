import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import Picker from "./Picker";

const OPTIONS = [
  { value: "en", label: "English" },
  { value: "uk", label: "Українська", lang: "uk" },
  { value: "de", label: "Deutsch" },
  { value: "pl", label: "Polski" },
] as const;

// A picker that keeps its own value
const Sample = () => {
  const [value, setValue] = useState<(typeof OPTIONS)[number]["value"]>("en");
  return (
    <>
      <Picker label="Widget language" hint="On stream" value={value} options={OPTIONS} onChange={setValue} />
      <button type="button">Elsewhere</button>
    </>
  );
};

describe("Picker", () => {
  it("opens a list of options and takes one by pointer", async () => {
    const user = userEvent.setup();
    render(<Sample />);
    const button = screen.getByRole("button", { name: "Widget language English" });
    expect(button).toHaveAccessibleDescription("On stream");
    await user.click(button);
    expect(screen.getByRole("listbox", { name: "Widget language" })).toHaveFocus();
    expect(screen.getByRole("option", { name: "English" })).toHaveAttribute("aria-selected", "true");
    await user.click(screen.getByRole("option", { name: "Deutsch" }));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Widget language Deutsch" })).toHaveFocus();
  });

  it("moves with the keys, finds by letter and takes with Enter", async () => {
    const user = userEvent.setup();
    render(<Sample />);
    screen.getByRole("button", { name: /Widget language/u }).focus();
    await user.keyboard("{ArrowDown}");
    const list = screen.getByRole("listbox");
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(list).toHaveAttribute("aria-activedescendant", expect.stringContaining("option-2"));
    await user.keyboard("{End}{Home}p");
    expect(list).toHaveAttribute("aria-activedescendant", expect.stringContaining("option-3"));
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Widget language Polski" })).toBeInTheDocument();
  });

  it("closes on Escape, on Tab and on a press outside", async () => {
    const user = userEvent.setup();
    render(<Sample />);
    const button = screen.getByRole("button", { name: /Widget language/u });
    await user.click(button);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(button).toHaveFocus();
    await user.click(button);
    await user.click(screen.getByRole("button", { name: "Elsewhere" }));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    await user.click(button);
    await user.keyboard("{Tab}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    await user.click(button);
    await user.click(button);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});
