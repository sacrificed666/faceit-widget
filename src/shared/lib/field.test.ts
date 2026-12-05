import { describe, expect, it } from "vitest";

import { field } from "./field";

describe("field", () => {
  it("reads a property of an object and nothing of anything else", () => {
    expect(field({ a: 1 }, "a")).toBe(1);
    expect(field({ a: 1 }, "b")).toBeUndefined();
    expect(field(null, "a")).toBeUndefined();
    expect(field("text", "length")).toBeUndefined();
  });
});
