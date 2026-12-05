import { describe, expect, it, vi } from "vitest";

import { FaceitError, type FaceitClient } from "@/shared/api/faceit";

import { checkFaceit, findPlayer, loadSnapshot, problemStatus, serverClient } from "./loader";

const ID = "0b7d1c2e-5a4f-4e3b-9c8d-7f6e5d4c3b2a";
const RAW = {
  player_id: ID,
  nickname: "anna",
  country: "UA",
  games: { cs2: { region: "EU", skill_level: 10, faceit_elo: 2450 } },
};
const MATCHES = {
  items: [{ stats: { "Match Id": "m1", "Match Finished At": 5, "Game Mode": "5v5", Result: "0", Rounds: "20" } }],
};

// A FACEIT client whose answers a test picks
const client = (overrides: Partial<FaceitClient> = {}): FaceitClient => ({
  find: vi.fn<FaceitClient["find"]>().mockResolvedValue(RAW),
  player: vi.fn<FaceitClient["player"]>().mockResolvedValue(RAW),
  matches: vi.fn<FaceitClient["matches"]>().mockResolvedValue(MATCHES),
  ranking: vi.fn<FaceitClient["ranking"]>().mockResolvedValue({ position: 812 }),
  game: vi.fn<FaceitClient["game"]>().mockResolvedValue({ game_id: "cs2" }),
  ...overrides,
});

describe("serverClient", () => {
  it("needs the key", () => {
    expect(serverClient({})).toBeNull();
    expect(serverClient({ FACEIT_API_KEY: "  " })).toBeNull();
    expect(serverClient({ FACEIT_API_KEY: "secret" })).not.toBeNull();
  });
});

describe("findPlayer", () => {
  it("finds a player by nickname", async () => {
    expect(await findPlayer(client(), "anna")).toMatchObject({ ok: true, value: { id: ID, elo: 2450 } });
  });

  it("tells a missing player from one without CS2", async () => {
    const missing = client({ find: vi.fn<FaceitClient["find"]>().mockResolvedValue(null) });
    expect(await findPlayer(missing, "ghost")).toEqual({ ok: false, problem: "missing" });
    const csgo = client({ find: vi.fn<FaceitClient["find"]>().mockResolvedValue({ player_id: ID, games: {} }) });
    expect(await findPlayer(csgo, "old")).toEqual({ ok: false, problem: "no-cs2" });
  });

  it("asks for the key before anything else", async () => {
    expect(await findPlayer(null, "anna")).toEqual({ ok: false, problem: "setup" });
  });

  it("turns FACEIT failures into problems", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const rejected = client({
      find: vi.fn<FaceitClient["find"]>().mockRejectedValue(new FaceitError("unauthorized", 401, "players")),
    });
    expect(await findPlayer(rejected, "anna")).toEqual({ ok: false, problem: "unauthorized" });
    const busy = client({
      find: vi.fn<FaceitClient["find"]>().mockRejectedValue(new FaceitError("rate-limited", 429, "players")),
    });
    expect(await findPlayer(busy, "anna")).toEqual({ ok: false, problem: "busy" });
    expect(warn).toHaveBeenCalledWith(expect.not.stringContaining("secret"));
  });

  it("lets programming errors through", async () => {
    const broken = client({ find: vi.fn<FaceitClient["find"]>().mockRejectedValue(new TypeError("bug")) });
    await expect(findPlayer(broken, "anna")).rejects.toThrow("bug");
  });
});

describe("loadSnapshot", () => {
  it("joins the profile, the ranking and the matches", async () => {
    const result = await loadSnapshot(client(), ID);
    expect(result).toMatchObject({ ok: true, value: { nickname: "anna", ranking: 812, countryRanking: 812 } });
    expect(result.ok && result.value.matches.map((match) => match.id)).toEqual(["m1"]);
  });

  it("keeps the widget without a ranking", async () => {
    const lost = client({ ranking: vi.fn<FaceitClient["ranking"]>().mockRejectedValue(new Error("down")) });
    expect(await loadSnapshot(lost, ID)).toMatchObject({ ok: true, value: { ranking: null, countryRanking: null } });
    const noRegion = client({
      player: vi.fn<FaceitClient["player"]>().mockResolvedValue({ ...RAW, games: { cs2: { faceit_elo: 900 } } }),
    });
    expect(await loadSnapshot(noRegion, ID)).toMatchObject({ ok: true, value: { ranking: null, region: null } });
  });

  it("reports a gone player and failures", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const gone = client({ player: vi.fn<FaceitClient["player"]>().mockResolvedValue(null) });
    expect(await loadSnapshot(gone, ID)).toEqual({ ok: false, problem: "missing" });
    expect(await loadSnapshot(null, ID)).toEqual({ ok: false, problem: "setup" });
    const down = client({
      matches: vi.fn<FaceitClient["matches"]>().mockRejectedValue(new FaceitError("unreachable", 500, "stats")),
    });
    expect(await loadSnapshot(down, ID)).toEqual({ ok: false, problem: "unreachable" });
  });
});

describe("checkFaceit", () => {
  it("passes when FACEIT takes the key", async () => {
    expect(await checkFaceit(client())).toEqual({ ok: true, value: true });
    expect(await checkFaceit(null)).toEqual({ ok: false, problem: "setup" });
  });

  it("fails when FACEIT rejects it", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const rejected = client({
      game: vi.fn<FaceitClient["game"]>().mockRejectedValue(new FaceitError("unauthorized", 403, "games/cs2")),
    });
    expect(await checkFaceit(rejected)).toEqual({ ok: false, problem: "unauthorized" });
  });
});

describe("problemStatus", () => {
  it("answers with a fitting status", () => {
    const problems = ["missing", "no-cs2", "busy", "setup", "unauthorized", "unreachable"] as const;
    expect(problems.map((problem) => problemStatus(problem))).toEqual([404, 404, 503, 503, 502, 502]);
  });
});
