import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CHAT_STORAGE_KEY, DEFAULT_CHAT, parseChat, updateChat, useChat } from "./store";

describe("chat store", () => {
  it("starts from the defaults and keeps the bot, the names and the language", () => {
    const { result } = renderHook(() => useChat());
    expect(result.current).toEqual(DEFAULT_CHAT);
    act(() => {
      updateChat((state) => ({ ...state, bot: "fossabot", language: "de", names: { ...state.names, elo: "!faceit" } }));
    });
    expect(result.current).toMatchObject({ bot: "fossabot", language: "de", names: { elo: "!faceit", last: "!last" } });
    expect(parseChat(localStorage.getItem(CHAT_STORAGE_KEY)).names.elo).toBe("!faceit");
  });

  it("falls back on broken entries and works without storage", () => {
    expect(parseChat("{")).toEqual(DEFAULT_CHAT);
    expect(parseChat('{"bot":"moobot","language":"ru","names":{"elo":"","rank":"place"}}')).toEqual({
      ...DEFAULT_CHAT,
      names: { ...DEFAULT_CHAT.names, rank: "!place" },
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const { result } = renderHook(() => useChat());
    act(() => {
      updateChat((state) => ({ ...state, bot: "streamlabs" }));
    });
    expect(result.current.bot).toBe("streamlabs");
    vi.restoreAllMocks();
  });
});
