import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DEFAULT_TEAM_BUILDER, parseTeamBuilder, TEAM_STORAGE_KEY, updateTeamBuilder, useTeamBuilder } from "./store";

describe("team builder store", () => {
  it("starts with one empty place and keeps the team between visits", () => {
    const { result } = renderHook(() => useTeamBuilder());
    expect(result.current).toEqual(DEFAULT_TEAM_BUILDER);
    act(() => {
      updateTeamBuilder((state) => ({
        ...state,
        nicknames: ["anna", "Bohdan"],
        language: "pl",
        scene: "nuke",
        team: { ...state.team, layout: "compact", look: { ...state.team.look, label: "Stack" } },
      }));
    });
    expect(result.current).toMatchObject({ nicknames: ["anna", "Bohdan"], language: "pl", scene: "nuke" });
    expect(localStorage.getItem(TEAM_STORAGE_KEY)).toContain("team=compact");
    expect(parseTeamBuilder(localStorage.getItem(TEAM_STORAGE_KEY)).team.look.label).toBe("Stack");
  });

  it("falls back on broken entries and keeps at most five short nicknames", () => {
    expect(parseTeamBuilder("{")).toEqual(DEFAULT_TEAM_BUILDER);
    expect(parseTeamBuilder('{"nicknames":[],"language":"ru","scene":"own","link":7}')).toEqual(DEFAULT_TEAM_BUILDER);
    const many = JSON.stringify({ nicknames: ["a", 2, "b", "c", "d", "e", "f", "x".repeat(40)] });
    const parsed = parseTeamBuilder(many);
    expect(parsed.nicknames).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("keeps working in memory when the storage is blocked", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const { result } = renderHook(() => useTeamBuilder());
    act(() => {
      updateTeamBuilder((state) => ({ ...state, nicknames: ["solo"] }));
    });
    expect(result.current.nicknames).toEqual(["solo"]);
    vi.restoreAllMocks();
  });
});
