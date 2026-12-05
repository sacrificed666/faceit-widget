import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SAMPLE_SNAPSHOT } from "@/features/widget/model/sample";

import { usePlayerLookup } from "./usePlayerLookup";

const ID = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";
const PROFILE = { id: ID, nickname: "anna", avatar: null, country: "ua", elo: 2450, level: 10, region: "EU" };

// Answers like the server, with a body and a status
const answer = (body: unknown, status = 200) => Response.json(body, { status });

// Lets the pause and the requests of the lookup run
const settle = async (ms = 500) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

describe("usePlayerLookup", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("waits for typing to pause, then finds the player and their numbers", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(answer(PROFILE))
      .mockResolvedValueOnce(answer({ ...SAMPLE_SNAPSHOT, ...PROFILE }));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(({ nickname }) => usePlayerLookup(nickname), { initialProps: { nickname: "anna" } });
    expect(result.current).toEqual({ status: "searching" });
    await settle();
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(["/api/players?nickname=anna", `/api/players/${ID}`]);
    expect(result.current).toMatchObject({ status: "found", profile: PROFILE, snapshot: { elo: 2450 } });
  });

  it("asks nothing for an empty or broken nickname", () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);
    const { result, rerender } = renderHook(({ nickname }) => usePlayerLookup(nickname), {
      initialProps: { nickname: "  " },
    });
    expect(result.current).toEqual({ status: "idle" });
    rerender({ nickname: "a b" });
    expect(result.current).toEqual({ status: "invalid" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["missing", "missing"],
    ["no-cs2", "no-cs2"],
    ["setup", "setup"],
    ["busy", "failed"],
  ] as const)("names the problem %s of the server", async (error, status) => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(answer({ error }, 404)));
    const { result } = renderHook(() => usePlayerLookup("anna"));
    await settle();
    expect(result.current).toEqual({ status });
  });

  it("fails on a broken answer or a lost connection", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(answer({ nickname: 1 })));
    const broken = renderHook(() => usePlayerLookup("anna"));
    await settle();
    expect(broken.result.current).toEqual({ status: "failed" });
    broken.unmount();
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockRejectedValue(new TypeError("offline")));
    const lost = renderHook(() => usePlayerLookup("anna"));
    await settle();
    expect(lost.result.current).toEqual({ status: "failed" });
  });

  it("keeps the profile when the numbers do not come", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(answer(PROFILE))
      .mockResolvedValueOnce(answer({ error: "busy" }, 503));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => usePlayerLookup("anna"));
    await settle();
    expect(result.current).toMatchObject({ status: "found", snapshot: null });
  });

  it("keeps the profile when the connection drops before the numbers", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(answer(PROFILE))
      .mockRejectedValueOnce(new TypeError("offline"));
    vi.stubGlobal("fetch", fetchMock);
    const { result } = renderHook(() => usePlayerLookup("anna"));
    await settle();
    expect(result.current).toMatchObject({ status: "found", profile: PROFILE, snapshot: null });
  });
});
