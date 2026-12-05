import { describe, expect, it } from "vitest";

import { parseNickname, parsePlayerId } from "./ids";

describe("parsePlayerId", () => {
  it("accepts a FACEIT player id in any letter case", () => {
    expect(parsePlayerId(" 0B7D1C2E-5A4F-4E3B-9C8D-7F6E5D4C3B2A ")).toBe("0b7d1c2e-5a4f-4e3b-9c8d-7f6e5d4c3b2a");
  });

  it("rejects anything else", () => {
    for (const value of [null, undefined, "", "anna", "../players", "0b7d1c2e-5a4f-4e3b-9c8d-7f6e5d4c3b2"]) {
      expect(parsePlayerId(value)).toBeNull();
    }
  });
});

describe("parseNickname", () => {
  it("keeps the letter case FACEIT needs", () => {
    expect(parseNickname("  JACKSONGG ")).toBe("JACKSONGG");
    expect(parseNickname("dot.ted_-1")).toBe("dot.ted_-1");
    expect(parseNickname("Олег")).toBe("Олег");
  });

  it("rejects what cannot be a nickname", () => {
    for (const value of [null, "", "a", "two words", "a/b", "x".repeat(33), "name?x=1"]) {
      expect(parseNickname(value)).toBeNull();
    }
  });
});
