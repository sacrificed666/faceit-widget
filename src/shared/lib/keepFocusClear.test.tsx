import { render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useKeepFocusClear } from "./keepFocusClear";

// A panel with sticky tabs on top, a sticky link at the foot and two switches
const Panel = () => {
  const panel = useRef<HTMLElement>(null);
  useKeepFocusClear(panel);
  return (
    <aside ref={panel}>
      <div role="tablist" style={{ position: "sticky" }} />
      <label>
        <input type="checkbox" aria-label="Low" />
      </label>
      <label>
        <input type="checkbox" aria-label="High" />
      </label>
      <div data-testid="link" style={{ position: "sticky" }} />
    </aside>
  );
};

// Places an element on the screen, as jsdom draws nothing
const place = (element: Element | null, top: number, bottom: number) => {
  if (!element) throw new Error("nothing to place");
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue(DOMRect.fromRect({ y: top, height: bottom - top }));
};

describe("useKeepFocusClear", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("scrolls a control reached by the keyboard out from under the sticky bars", () => {
    const { container, getByLabelText, getByTestId } = render(<Panel />);
    const scroll = vi.spyOn(window, "scrollBy").mockReturnValue();
    vi.spyOn(window, "innerHeight", "get").mockReturnValue(700);
    place(container.querySelector("[role='tablist']"), 8, 68);
    place(getByTestId("link"), 600, 700);
    const low = getByLabelText("Low");
    const high = getByLabelText("High");
    vi.spyOn(low, "matches").mockReturnValue(true);
    vi.spyOn(high, "matches").mockReturnValue(true);
    place(low.closest("label"), 640, 680);
    low.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(scroll).toHaveBeenLastCalledWith({ top: 92, behavior: "instant" });
    place(high.closest("label"), 30, 70);
    high.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(scroll).toHaveBeenLastCalledWith({ top: -50, behavior: "instant" });
    place(high.closest("label"), 200, 240);
    high.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(scroll).toHaveBeenCalledTimes(2);
  });

  it("leaves a mouse click and a bar off the screen alone", () => {
    const { getByLabelText, getByTestId } = render(<Panel />);
    const scroll = vi.spyOn(window, "scrollBy").mockReturnValue();
    vi.spyOn(window, "innerHeight", "get").mockReturnValue(700);
    place(getByTestId("link"), 900, 1000);
    const low = getByLabelText("Low");
    vi.spyOn(low, "matches").mockReturnValue(false);
    low.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    vi.spyOn(low, "matches").mockReturnValue(true);
    place(low.closest("label"), 300, 340);
    low.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(scroll).not.toHaveBeenCalled();
  });
});
