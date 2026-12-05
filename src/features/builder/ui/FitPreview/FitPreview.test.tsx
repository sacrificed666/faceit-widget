import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import FitPreview from "./FitPreview";

// Gives every element the same layout size
const sizeAll = (width: number, height: number) => {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(width);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(height);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(116);
};

describe("FitPreview", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shrinks its content to fit the box, never above the most it may", () => {
    sizeAll(400, 100);
    const { container } = render(<FitPreview max={0.8}>wide</FitPreview>);
    const content = container.querySelector<HTMLElement>("[inert] > div");
    expect(content?.style.scale).toBe("0.46");
  });

  it("waits for content with a size", () => {
    sizeAll(0, 0);
    const { container } = render(<FitPreview>empty</FitPreview>);
    expect(container.querySelector<HTMLElement>("[inert] > div")?.style.scale).toBe("0.5");
  });
});
