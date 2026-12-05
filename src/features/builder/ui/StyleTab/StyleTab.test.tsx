import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { DEFAULT_SETTINGS, type WidgetSettings } from "@/features/widget/model/settings";
import { renderWithI18n } from "@/test/render";

import MotionTab from "../MotionTab/MotionTab";
import StyleTab from "./StyleTab";

type Change = (change: Partial<WidgetSettings>) => void;

describe("StyleTab", () => {
  it("changes the surface, the edge, the shadow and the place", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn<Change>();
    renderWithI18n(<StyleTab settings={DEFAULT_SETTINGS} level={8} onChange={onChange} />);
    await user.click(within(screen.getByRole("group", { name: "Theme" })).getByText("Light"));
    await user.click(screen.getByRole("button", { name: "Edge Fine" }));
    await user.click(screen.getByRole("option", { name: "Accent" }));
    await user.click(screen.getByRole("button", { name: "Shadow Soft" }));
    await user.click(screen.getByRole("option", { name: "Glow" }));
    await user.click(within(screen.getByRole("group", { name: "Place in the source" })).getByText("Right"));
    fireEvent.change(screen.getByRole("slider", { name: "Background" }), { target: { value: "30" } });
    fireEvent.change(screen.getByLabelText("Your colour"), { target: { value: "#ABCDEF" } });
    fireEvent.change(screen.getByLabelText("Text colour"), { target: { value: "#FAFAFA" } });
    expect(onChange.mock.calls.map(([change]) => change)).toEqual([
      { theme: "light" },
      { border: "accent" },
      { shadow: "glow" },
      { align: "right" },
      { opacity: 30 },
      { accent: "abcdef" },
      { ink: "fafafa" },
    ]);
  });

  it("hides the opacity without a fill and goes back to the theme colours", async () => {
    const onChange = vi.fn<Change>();
    renderWithI18n(
      <StyleTab
        settings={{ ...DEFAULT_SETTINGS, fill: "none", surface: "101010", accent: "123456" }}
        level={8}
        onChange={onChange}
      />,
    );
    expect(screen.queryByRole("slider", { name: "Background" })).not.toBeInTheDocument();
    expect(screen.getByText("#101010")).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole("button", { name: "Background colour: From the theme" }));
    expect(onChange).toHaveBeenCalledWith({ surface: "auto" });
    expect(screen.getByRole("radio", { name: "Orange" })).not.toBeChecked();
  });

  it("turns the coloured stats off again", async () => {
    const onChange = vi.fn<Change>();
    renderWithI18n(
      <StyleTab settings={{ ...DEFAULT_SETTINGS, effects: ["tint", "pulse"] }} level={8} onChange={onChange} />,
    );
    await userEvent.setup().click(screen.getByRole("switch", { name: "Coloured stats" }));
    expect(onChange).toHaveBeenCalledWith({ effects: ["pulse"] });
  });
});

describe("StyleTab kits", () => {
  it("puts a kit's whole look over the settings and keeps the layout", async () => {
    const onChange = vi.fn<Change>();
    renderWithI18n(<StyleTab settings={{ ...DEFAULT_SETTINGS, layout: "bar" }} level={8} onChange={onChange} />);
    expect(screen.getByRole("radio", { name: "Classic" })).toBeChecked();
    await userEvent.setup().click(screen.getByRole("radio", { name: "Retro" }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ layout: "bar", font: "pixel", shadow: "hard", pattern: "lines", accent: "f5b400" }),
    );
  });
});

describe("MotionTab", () => {
  it("switches the flash after a match off and on", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn<Change>();
    const { rerender } = renderWithI18n(<MotionTab settings={DEFAULT_SETTINGS} onChange={onChange} />);
    await user.click(screen.getByRole("switch", { name: "Flash after a match" }));
    expect(onChange).toHaveBeenLastCalledWith({ effects: ["count", "caps", "lines", "result"] });
    rerender(<MotionTab settings={{ ...DEFAULT_SETTINGS, effects: [] }} onChange={onChange} />);
    await user.click(screen.getByRole("switch", { name: "Flash after a match" }));
    expect(onChange).toHaveBeenLastCalledWith({ effects: ["pulse"] });
    await user.click(screen.getByRole("switch", { name: "Result card" }));
    expect(onChange).toHaveBeenLastCalledWith({ effects: ["result"] });
  });
});
