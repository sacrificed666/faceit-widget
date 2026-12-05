import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { DEFAULT_SETTINGS, goalAbove, type WidgetSettings } from "@/features/widget/model/settings";
import { renderWithI18n } from "@/test/render";

import ContentTab from "./ContentTab";

type Change = (change: Partial<WidgetSettings>) => void;

describe("ContentTab", () => {
  it("moves a goal already reached past the ELO when the goal is switched on", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn<Change>();
    const { rerender } = renderWithI18n(<ContentTab settings={DEFAULT_SETTINGS} elo={3120} onChange={onChange} />);
    await user.click(screen.getByRole("switch", { name: "ELO goal" }));
    expect(onChange).toHaveBeenLastCalledWith({ parts: expect.arrayContaining(["goal"]), goal: 3500 });
    rerender(<ContentTab settings={DEFAULT_SETTINGS} elo={2100} onChange={onChange} />);
    await user.click(screen.getByRole("switch", { name: "ELO goal" }));
    expect(onChange).toHaveBeenLastCalledWith({ parts: expect.arrayContaining(["goal"]) });
  });

  it("finds the next round goal and keeps it in range", () => {
    expect(goalAbove(2999)).toBe(3000);
    expect(goalAbove(3000)).toBe(3500);
    expect(goalAbove(4999)).toBe(5000);
    expect(goalAbove(6000)).toBe(5000);
  });
});
