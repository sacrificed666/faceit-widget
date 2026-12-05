import { describe, expect, it } from "vitest";

import type { MatchLine } from "@/features/player/model/types";
import { createFormatter } from "@/shared/lib/format";

import { averages, formatStat, streakOf, toneOf } from "./stats";

// A match with the numbers a test needs
const line = (overrides: Partial<MatchLine>): MatchLine => ({
  id: "m",
  finishedAt: 0,
  map: "de_mirage",
  won: true,
  teamScore: 13,
  opponentScore: 9,
  rounds: 20,
  kills: 20,
  deaths: 10,
  assists: 4,
  adr: 100,
  hsPercent: 50,
  mvps: 2,
  rating: 1.2,
  ...overrides,
});

describe("averages", () => {
  it("weighs damage by rounds and headshots by kills", () => {
    const matches = [
      line({ rounds: 30, kills: 30, deaths: 20, adr: 90, hsPercent: 60, won: false, mvps: 4, rating: 1 }),
      line({ rounds: 10, kills: 10, deaths: 20, adr: 50, hsPercent: 20, won: true, mvps: 0, rating: 0.6 }),
    ];
    const result = averages(matches, 20);
    expect(result.kd).toBe(1);
    expect(result.adr).toBe(80);
    expect(result.hs).toBe(50);
    expect(result.wr).toBe(50);
    expect(result.kr).toBe(1);
    expect(result.kills).toBe(20);
    expect(result.rating).toBeCloseTo(0.8);
    expect(result.mvps).toBe(2);
    expect(result.kad).toEqual([20, 4, 20]);
  });

  it("looks only at the latest matches of the window", () => {
    const matches = [line({ won: true }), line({ won: false }), line({ won: false })];
    expect(averages(matches, 1).wr).toBe(100);
  });

  it("has nothing to say without matches", () => {
    expect(Object.values(averages([], 20)).every((value) => value === null)).toBe(true);
  });

  it("counts kills as the K/D of a match without deaths", () => {
    expect(averages([line({ kills: 7, deaths: 0 })], 20).kd).toBe(7);
    expect(averages([line({ kills: 0, deaths: 0 })], 20).kd).toBeNull();
  });
});

describe("streakOf", () => {
  it("counts the run of the latest result", () => {
    expect(streakOf([line({ won: true }), line({ won: true }), line({ won: false })])).toBe(2);
    expect(streakOf([line({ won: false }), line({ won: true })])).toBe(-1);
    expect(streakOf([line({ won: false }), line({ won: false })])).toBe(-2);
    expect(streakOf([])).toBeNull();
  });
});

describe("toneOf", () => {
  it("marks good and weak numbers by the same thresholds everywhere", () => {
    expect(toneOf("kd", 1.25)).toBe("good");
    expect(toneOf("kd", 1)).toBeNull();
    expect(toneOf("kd", 0.8)).toBe("bad");
    expect(toneOf("adr", 90)).toBe("good");
    expect(toneOf("kad", [20, 3, 15])).toBe("good");
    expect(toneOf("kad", [8, 3, 0])).toBe("good");
    expect(toneOf("streak", -3)).toBe("bad");
    expect(toneOf("streak", 2)).toBe("good");
    expect(toneOf("hs", 60)).toBeNull();
    expect(toneOf("wr", null)).toBeNull();
  });
});

describe("formatStat", () => {
  it("writes each kind of number for the language", () => {
    const format = createFormatter("de");
    expect(formatStat("kd", 1.234, format)).toBe("1,23");
    expect(formatStat("adr", 81.26, format)).toBe("81,3");
    expect(formatStat("hs", 52.4, format)).toMatch(/^52\s%$/u);
    expect(formatStat("wr", null, format)).toBe("-");
    expect(formatStat("kad", [18.4, 4.2, 15.6], format)).toBe("18/4/16");
    expect(formatStat("streak", -3, format)).toBe("3");
  });
});
