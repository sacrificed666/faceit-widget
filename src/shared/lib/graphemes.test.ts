import { describe, expect, it } from "vitest";

import { graphemes } from "./graphemes";

describe("graphemes", () => {
  it("counts what a reader sees", () => {
    expect(graphemes("elo")).toEqual(["e", "l", "o"]);
    expect(graphemes("👍🏽ок")).toHaveLength(3);
    expect(graphemes("")).toEqual([]);
  });
});
