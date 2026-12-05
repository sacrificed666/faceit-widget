import { describe, expect, it } from "vitest";

import { SAMPLE_SNAPSHOT } from "./sample";
import { readProblem, readSnapshot } from "./snapshot";

describe("readSnapshot", () => {
  it("accepts what the server sends", () => {
    const body: unknown = structuredClone(SAMPLE_SNAPSHOT);
    expect(readSnapshot(body)).toEqual(SAMPLE_SNAPSHOT);
  });

  it("rejects anything shaped differently", () => {
    expect(readSnapshot(null)).toBeNull();
    expect(readSnapshot({ ...SAMPLE_SNAPSHOT, elo: "1684" })).toBeNull();
    expect(readSnapshot({ ...SAMPLE_SNAPSHOT, avatar: 7 })).toBeNull();
    expect(readSnapshot({ ...SAMPLE_SNAPSHOT, ranking: "1" })).toBeNull();
    expect(readSnapshot({ ...SAMPLE_SNAPSHOT, matches: [{ id: "x" }] })).toBeNull();
    expect(readSnapshot({ ...SAMPLE_SNAPSHOT, matches: [null] })).toBeNull();
  });
});

describe("readProblem", () => {
  it("names the problem of an error answer", () => {
    expect(readProblem({ error: "missing" })).toBe("missing");
    expect(readProblem("<html>")).toBe("unreachable");
  });
});
