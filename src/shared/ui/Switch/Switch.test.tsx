import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import Switch from "./Switch";

describe("Switch", () => {
  it("is a named switch described by its hint", async () => {
    const onChange = vi.fn<(checked: boolean) => void>();
    render(<Switch label="Avatar" hint="Your FACEIT picture" checked={false} onChange={onChange} />);
    const control = screen.getByRole("switch", { name: "Avatar" });
    expect(control).toHaveAccessibleDescription("Your FACEIT picture");
    await userEvent.setup().click(screen.getByText("Avatar"));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("can be off limits", () => {
    render(<Switch label="Stats" checked onChange={vi.fn<(checked: boolean) => void>()} disabled />);
    expect(screen.getByRole("switch", { name: "Stats" })).toBeDisabled();
  });
});
