import { describe, expect, it, vi } from "vitest";

import type { MatchLine } from "@/features/player/model/types";

import {
  continueSession,
  dayStart,
  loadSession,
  parseSession,
  saveSession,
  SESSION_GAP,
  sessionKey,
  sessionRecord,
  startSession,
} from "./session";

const HOUR = 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 1, 20);

// A match that finished some hours before now
const match = (hoursAgo: number, won: boolean): MatchLine => ({
  id: `m-${String(hoursAgo)}`,
  finishedAt: NOW - hoursAgo * HOUR,
  map: "de_nuke",
  won,
  teamScore: won ? 13 : 8,
  opponentScore: won ? 8 : 13,
  rounds: 24,
  kills: 20,
  deaths: 18,
  assists: 4,
  adr: 80,
  hsPercent: 50,
  mvps: 3,
  rating: 1.05,
});

const PLAYER = { id: "p1", elo: 2010, ranking: 812, matches: [match(0.5, true), match(1, false), match(5, true)] };

// A stored session from an older widget or with nothing on its trail yet
const stored = (fields: { playerId?: string; startedAt: number; startElo: number; seenAt: number }) => ({
  playerId: "p1",
  startRanking: 820,
  points: [],
  ...fields,
});

describe("continueSession", () => {
  it("starts a session at the current ELO", () => {
    expect(continueSession(null, PLAYER, NOW)).toEqual({
      playerId: "p1",
      startedAt: NOW,
      startElo: 2010,
      startRanking: 812,
      seenAt: NOW,
      points: [],
    });
  });

  it("keeps a session while matches and the widget stay close together", () => {
    const before = stored({ startedAt: NOW - 3 * HOUR, startElo: 1980, seenAt: NOW - 60_000 });
    expect(continueSession(before, PLAYER, NOW)).toEqual({ ...before, seenAt: NOW, points: [2010] });
  });

  it("starts again after a long break without the widget", () => {
    const before = stored({ startedAt: NOW - HOUR, startElo: 1980, seenAt: NOW - SESSION_GAP - 1 });
    expect(continueSession(before, PLAYER, NOW).startedAt).toBe(NOW);
  });

  it("starts again after a long break without a match, even with the widget open", () => {
    const before = stored({ startedAt: NOW - 4 * HOUR, startElo: 1980, seenAt: NOW - 30_000 });
    expect(continueSession(before, { ...PLAYER, matches: [match(3, true)] }, NOW).startedAt).toBe(NOW);
  });

  it("waits as long as the chosen break", () => {
    const before = stored({ startedAt: NOW - 5 * HOUR, startElo: 1980, seenAt: NOW - 3 * HOUR });
    const recent = { ...PLAYER, matches: [match(3, true)] };
    expect(continueSession(before, recent, NOW, 4 * HOUR).startedAt).toBe(before.startedAt);
    expect(continueSession(before, recent, NOW, 2 * HOUR).startedAt).toBe(NOW);
  });

  it("starts again for another player", () => {
    const before = stored({ playerId: "p2", startedAt: NOW - HOUR, startElo: 1000, seenAt: NOW });
    expect(continueSession(before, PLAYER, NOW)).toMatchObject({ playerId: "p1", startElo: 2010 });
  });
});

describe("a day as the session", () => {
  it("counts from midnight with the first ELO of the day", () => {
    const session = continueSession(null, PLAYER, NOW, SESSION_GAP, "today");
    expect(session).toMatchObject({ startedAt: dayStart(NOW), startElo: 2010 });
    expect(sessionRecord(session, PLAYER).wins + sessionRecord(session, PLAYER).losses).toBeGreaterThan(0);
  });

  it("keeps the day until the next midnight", () => {
    const morning = stored({ startedAt: dayStart(NOW), startElo: 1950, seenAt: NOW - 8 * HOUR });
    expect(continueSession(morning, PLAYER, NOW, SESSION_GAP, "today")).toEqual({
      ...morning,
      seenAt: NOW,
      points: [2010],
    });
    const yesterday = { ...morning, startedAt: dayStart(NOW) - 24 * HOUR };
    expect(continueSession(yesterday, PLAYER, NOW, SESSION_GAP, "today").startElo).toBe(2010);
  });

  it("keeps the day apart from the stream", () => {
    expect(sessionKey("p1", "today")).toBe("faceit-widget/today/p1");
    saveSession(startSession({ id: "p1", elo: 1, ranking: null }, NOW), "today");
    expect(loadSession("p1", "today")?.startElo).toBe(1);
    expect(loadSession("p1")).toBeNull();
  });
});

describe("sessionRecord", () => {
  it("counts the matches since the start and the ELO change", () => {
    const session = startSession({ id: "p1", elo: 1980, ranking: 820 }, NOW - 2 * HOUR);
    expect(sessionRecord(session, PLAYER)).toEqual({
      change: 30,
      wins: 1,
      losses: 1,
      rankChange: 8,
      trend: [1980, 2010],
    });
  });

  it("draws the trail of every new ELO and keeps only the latest points", () => {
    let session = startSession({ id: "p1", elo: 2000, ranking: null }, NOW - HOUR);
    for (const elo of [2000, 2025, 2025, 2001, ...Array.from({ length: 50 }, (_, index) => 2100 + index)]) {
      session = continueSession(session, { ...PLAYER, elo, ranking: null }, NOW);
    }
    expect(session.points).toHaveLength(40);
    expect(session.points.at(-1)).toBe(2149);
    expect(sessionRecord(session, { ...PLAYER, elo: 2149, ranking: null })).toMatchObject({ rankChange: null });
    const short = continueSession(
      startSession({ id: "p1", elo: 2000, ranking: 5 }, NOW),
      { ...PLAYER, elo: 2025 },
      NOW,
    );
    expect(short.points).toEqual([2025]);
  });
});

describe("stored sessions", () => {
  it("round-trips through the browser storage", () => {
    const session = startSession({ id: "p1", elo: 1500, ranking: 99 }, NOW);
    saveSession(session);
    expect(localStorage.getItem(sessionKey("p1"))).toContain('"startElo":1500');
    expect(loadSession("p1")).toEqual(session);
    expect(loadSession("p9")).toBeNull();
  });

  it("ignores broken entries", () => {
    expect(parseSession("{")).toBeNull();
    expect(parseSession("7")).toBeNull();
    expect(parseSession('{"playerId":"p1","startedAt":"x","startElo":1,"seenAt":1}')).toBeNull();
    expect(parseSession('{"playerId":"p1","startedAt":1,"startElo":1,"seenAt":1,"points":[2,"x",3]}')).toMatchObject({
      startRanking: null,
      points: [2, 3],
    });
  });

  it("survives a blocked storage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(loadSession("p1")).toBeNull();
    expect(() => saveSession(startSession({ id: "p1", elo: 1, ranking: null }, NOW))).not.toThrow();
  });
});
