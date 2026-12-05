import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS } from "@/features/widget/model/settings";

import { DEFAULT_STAGE } from "./stage";
import { BUILDER_STORAGE_KEY, DEFAULT_BUILDER, parseBuilder, updateBuilder, useBuilder } from "./store";

describe("builder store", () => {
  it("starts from the defaults", () => {
    expect(renderHook(() => useBuilder()).result.current).toEqual(DEFAULT_BUILDER);
  });

  it("keeps the nickname, the language and the look between visits", () => {
    const { result } = renderHook(() => useBuilder());
    act(() => {
      updateBuilder((state) => ({
        ...state,
        nickname: "anna",
        language: "uk",
        settings: { ...state.settings, layout: "bar", accent: "22c55e" },
      }));
    });
    expect(result.current).toMatchObject({ nickname: "anna", language: "uk", settings: { layout: "bar" } });
    expect(localStorage.getItem(BUILDER_STORAGE_KEY)).toContain("layout=bar");
    expect(parseBuilder(localStorage.getItem(BUILDER_STORAGE_KEY)).settings.accent).toBe("22c55e");
  });

  it("falls back on broken entries", () => {
    expect(parseBuilder("{")).toEqual(DEFAULT_BUILDER);
    expect(parseBuilder("[]")).toMatchObject({ nickname: "", language: null });
    expect(parseBuilder('{"nickname":7,"language":"ru","look":"layout=huge","stage":{"scene":"own"}}')).toEqual({
      nickname: "",
      language: null,
      settings: DEFAULT_SETTINGS,
      stage: DEFAULT_STAGE,
    });
  });
});
