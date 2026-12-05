import { describe, expect, it } from "vitest";

import { lacksCs2, parseMatch, parseMatches, parseProfile, parseRanking } from "./parse";

const PROFILE = {
  player_id: "0b7d1c2e-5a4f-4e3b-9c8d-7f6e5d4c3b2a",
  nickname: "anna",
  avatar: "https://distribution.faceit-cdn.net/images/anna.jpg",
  country: "UA",
  games: { cs2: { region: "eu", skill_level: 10, faceit_elo: 2450 } },
};

// FACEIT statistics of one match
const stats = (overrides: Record<string, string | number> = {}) => ({
  "Match Id": "1-abc",
  "Match Finished At": 1_764_000_000_000,
  "Game Mode": "5v5",
  Result: "1",
  Map: "de_mirage",
  Score: "13 / 11",
  "Final Score": "13",
  Rounds: "24",
  Kills: "24",
  Deaths: "16",
  Assists: "5",
  ADR: "92.4",
  "Headshots %": "52",
  MVPs: "4",
  "Double Kills": "3",
  "Triple Kills": "1",
  "Quadro Kills": "0",
  "Penta Kills": "0",
  ...overrides,
});

describe("parseProfile", () => {
  it("reads the CS2 profile", () => {
    expect(parseProfile(PROFILE)).toEqual({
      id: PROFILE.player_id,
      nickname: "anna",
      avatar: "https://distribution.faceit-cdn.net/images/anna.jpg",
      country: "ua",
      elo: 2450,
      level: 10,
      region: "EU",
    });
  });

  it("drops pictures from other hosts and odd countries and regions", () => {
    const profile = parseProfile({
      ...PROFILE,
      avatar: "https://evil.example/x.png",
      country: "Ukraine",
      games: { cs2: { region: "<b>", skill_level: "3", faceit_elo: "820" } },
    });
    expect(profile).toMatchObject({ avatar: null, country: null, region: null, level: 3, elo: 820 });
    expect(parseProfile({ ...PROFILE, avatar: "not a url" })?.avatar).toBeNull();
  });

  it("needs an id, a nickname and CS2", () => {
    expect(parseProfile({ ...PROFILE, player_id: "" })).toBeNull();
    expect(parseProfile({ ...PROFILE, nickname: null })).toBeNull();
    expect(parseProfile({ ...PROFILE, games: {} })).toBeNull();
    expect(parseProfile(null)).toBeNull();
    expect(lacksCs2({ ...PROFILE, games: { csgo: {} } })).toBe(true);
    expect(lacksCs2(PROFILE)).toBe(false);
    expect(lacksCs2(null)).toBe(false);
  });
});

describe("parseMatch", () => {
  it("reads a 5v5 match with its rating", () => {
    expect(parseMatch(stats())).toEqual({
      id: "1-abc",
      finishedAt: 1_764_000_000_000,
      map: "de_mirage",
      won: true,
      teamScore: 13,
      opponentScore: 11,
      rounds: 24,
      kills: 24,
      deaths: 16,
      assists: 5,
      adr: 92.4,
      hsPercent: 52,
      mvps: 4,
      rating: 1.253,
    });
  });

  it("skips other modes and broken entries", () => {
    expect(parseMatch(stats({ "Game Mode": "Wingman" }))).toBeNull();
    expect(parseMatch(stats({ "Match Id": "" }))).toBeNull();
    expect(parseMatch(stats({ "Match Finished At": "soon" }))).toBeNull();
    expect(parseMatch(stats({ Kills: "", ADR: "n/a" }))).toMatchObject({ kills: 0, adr: 0 });
    expect(parseMatch(stats({ Map: "<script>", "Final Score": "", Result: "0" }))).toMatchObject({
      map: "",
      teamScore: 11,
      opponentScore: 13,
    });
  });
});

describe("parseMatches", () => {
  it("keeps valid matches once, newest first", () => {
    const items = [
      { stats: stats({ "Match Id": "old", "Match Finished At": 1 }) },
      { stats: stats({ "Match Id": "new", "Match Finished At": 3 }) },
      { stats: stats({ "Match Id": "new", "Match Finished At": 3 }) },
      { stats: stats({ "Game Mode": "2v2" }) },
      "junk",
    ];
    expect(parseMatches({ items }).map((match) => match.id)).toEqual(["new", "old"]);
    expect(parseMatches({})).toEqual([]);
  });
});

describe("parseRanking", () => {
  it("reads a position above zero", () => {
    expect(parseRanking({ position: 812 })).toBe(812);
    expect(parseRanking({ position: 0 })).toBeNull();
    expect(parseRanking(null)).toBeNull();
  });
});
