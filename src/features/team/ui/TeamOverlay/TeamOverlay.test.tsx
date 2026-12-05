import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SAMPLE_SNAPSHOT } from "@/features/widget/model/sample";
import { pickWidgetMessages } from "@/features/widget/model/text";
import { CATALOG } from "@/test/render";

import TeamOverlay from "./TeamOverlay";

const A = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";
const B = "0b7d1c2e-5a4f-4e3b-9c8d-000000000002";
let query = "";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(query) }));

// Answers like the server, with a body and a status
const answer = (body: unknown, status = 200) => Response.json(body, { status });

// The answer of the team route for two players, the second one gone
const TEAM = {
  members: [
    { id: A, snapshot: { ...SAMPLE_SNAPSHOT, id: A, nickname: "anna", elo: 2450, level: 10 } },
    { id: B, problem: "missing" },
  ],
};

// Lets the requests and timers of the overlay run
const settle = async (ms = 0) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

// Draws the overlay for a link
const open = (search: string) => {
  query = search;
  return render(<TeamOverlay locale="en" messages={pickWidgetMessages(CATALOG.en)} />);
};

describe("TeamOverlay", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: Date.UTC(2026, 11, 1, 20) });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("asks for players when the link names none", () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>());
    open("team=list");
    expect(screen.getByText(/This link names no players/u)).toBeInTheDocument();
  });

  it("draws the players it finds, asks again every 30 seconds and keeps them through a failure", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(answer(TEAM))
      .mockRejectedValueOnce(new TypeError("offline"));
    vi.stubGlobal("fetch", fetchMock);
    open(`players=${A},${B}&team=compact`);
    expect(screen.getByText(/Loading FACEIT stats/u)).toBeInTheDocument();
    await settle();
    expect(screen.getByRole("article", { name: "FACEIT team" })).toHaveTextContent("anna");
    expect(fetchMock).toHaveBeenCalledWith(`/api/team?players=${A},${B}`, expect.anything());
    await settle(30_000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("article", { name: "FACEIT team" })).toHaveTextContent("anna");
  });

  it("names a missing key and a server that does not answer", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(answer({ error: "setup" }, 503)));
    const setup = open(`players=${A}`);
    await settle();
    expect(screen.getByText(/no FACEIT API key/u)).toBeInTheDocument();
    setup.unmount();
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockResolvedValue(answer({ members: [{ id: A, problem: "missing" }] })),
    );
    open(`players=${A}`);
    await settle();
    expect(screen.getByText(/FACEIT is not answering/u)).toBeInTheDocument();
  });
});
