import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CATALOG } from "@/test/render";

import { SAMPLE_SNAPSHOT } from "../../model/sample";
import { sessionKey } from "../../model/session";
import { pickWidgetMessages } from "../../model/text";
import Overlay from "./Overlay";

const ID = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";
const NOW = Date.UTC(2026, 11, 1, 20);
let query = "";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(query) }));

// The player the mocked server knows
const PLAYER = { ...SAMPLE_SNAPSHOT, id: ID, nickname: "anna", elo: 2450, level: 10, ranking: 812 };

// Answers like the server, with a body and a status
const answer = (body: unknown, status = 200) => Response.json(body, { status });

// Lets the requests and timers of the overlay run
const settle = async (ms = 0) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

// Draws the overlay for a link
const open = (search: string) => {
  query = search;
  return render(<Overlay locale="en" messages={pickWidgetMessages(CATALOG.en)} />);
};

describe("Overlay", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
  });

  afterEach(() => {
    vi.useRealTimers();
    delete document.documentElement.dataset.entered;
  });

  it("asks for a player when the link names none", () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);
    open("layout=card");
    expect(screen.getByText("This widget link names no player. Copy it again from the builder.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("loads the player, keeps a session and asks again every 30 seconds", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => answer(PLAYER));
    vi.stubGlobal("fetch", fetchMock);
    open(`player=${ID}&layout=bar`);
    expect(screen.getByText("Loading FACEIT stats…")).toBeInTheDocument();
    await settle();
    expect(screen.getByRole("article", { name: "FACEIT widget" })).toHaveTextContent("anna");
    expect(fetchMock).toHaveBeenCalledWith(`/api/players/${ID}`, expect.objectContaining({ cache: "no-store" }));
    expect(JSON.parse(localStorage.getItem(sessionKey(ID)) ?? "{}")).toMatchObject({ startElo: 2450, startedAt: NOW });
    await settle(1300);
    expect(document.documentElement.dataset.entered).toBe("");
    await settle(30_000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("counts the ELO change since the stored session began", async () => {
    localStorage.setItem(
      sessionKey(ID),
      JSON.stringify({ playerId: ID, startedAt: NOW - 600_000, startElo: 2400, seenAt: NOW - 60_000 }),
    );
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockImplementation(async () => answer(PLAYER)),
    );
    open(`player=${ID}`);
    await settle();
    expect(screen.getByRole("article")).toHaveTextContent("ELO change this session: +50");
  });

  it("begins a new session on a double click", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockImplementation(async () => answer(PLAYER)),
    );
    open(`player=${ID}`);
    fireEvent.doubleClick(document.body);
    expect(screen.queryByText("New session")).not.toBeInTheDocument();
    await settle();
    vi.setSystemTime(NOW + 60_000);
    fireEvent.doubleClick(document.body);
    expect(screen.getByText("New session")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(sessionKey(ID)) ?? "{}")).toMatchObject({ startedAt: NOW + 60_000 });
    await settle(2500);
    expect(screen.queryByText("New session")).not.toBeInTheDocument();
  });

  it("glows in the colour of a match that just ended", async () => {
    const won = { ...PLAYER.matches[0], id: "new-match", won: true, finishedAt: NOW + 1000 };
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(answer(PLAYER))
      .mockResolvedValueOnce(answer({ ...PLAYER, elo: 2475, matches: [won, ...PLAYER.matches] }));
    vi.stubGlobal("fetch", fetchMock);
    open(`player=${ID}&count=today`);
    await settle();
    await settle(30_000);
    expect(screen.getByRole("article").className).toMatch(/flash-win/u);
    expect(screen.getByText("+25 ELO").closest("output")).toHaveTextContent(/Win.*Mirage/u);
    await settle(1600);
    expect(screen.getByRole("article").className).not.toMatch(/flash-win/u);
    await settle(6000);
    expect(screen.queryByText("+25 ELO")).not.toBeInTheDocument();
    expect(localStorage.getItem(`faceit-widget/today/${ID}`)).toContain('"startElo":2450');
  });

  it("keeps the last numbers when FACEIT stops answering", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(answer(PLAYER))
      .mockRejectedValueOnce(new TypeError("offline"));
    vi.stubGlobal("fetch", fetchMock);
    open(`player=${ID}`);
    await settle();
    await settle(30_000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("article")).toHaveTextContent("anna");
  });

  it("says what went wrong before any numbers arrived", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(answer({ error: "busy" }, 503)));
    open(`player=${ID}`);
    await settle();
    expect(screen.getByText("FACEIT is not answering. The widget keeps trying.")).toBeInTheDocument();
  });

  it("tells a gone player, one without CS2 and a missing key apart", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(answer({ error: "missing" }, 404)));
    const { unmount } = open(`player=${ID}`);
    await settle();
    expect(screen.getByText(/FACEIT no longer knows this player/u)).toBeInTheDocument();
    unmount();
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(answer({ error: "no-cs2" }, 404)));
    const later = open(`player=${ID}`);
    await settle();
    expect(screen.getByText(/has not played CS2 on FACEIT yet/u)).toBeInTheDocument();
    later.unmount();
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(answer({ error: "setup" }, 503)));
    open(`player=${ID}`);
    await settle();
    expect(screen.getByText("The server has no FACEIT API key yet.")).toBeInTheDocument();
  });

  it("treats an answer it cannot read as a failure", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(answer({ nickname: 7 })));
    open(`player=${ID}`);
    await settle();
    expect(screen.getByText("FACEIT is not answering. The widget keeps trying.")).toBeInTheDocument();
  });
});
