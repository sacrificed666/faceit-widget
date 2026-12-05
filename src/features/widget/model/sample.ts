import type { MatchLine, Snapshot } from "@/features/player/model/types";

import type { SessionRecord } from "./session";

const HOUR = 60 * 60 * 1000;

// The maps the sample plays, in turn
const MAPS = ["de_mirage", "de_inferno", "de_ancient", "de_nuke", "de_anubis", "de_dust2", "de_train"];

// A small seeded generator, so the sample looks the same on every visit
const seeded = (seed: number) => {
  let state = seed;
  return () => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return state / 2_147_483_648;
  };
};

// A hundred believable matches of a level 8 player
const sampleMatches = (): MatchLine[] => {
  const next = seeded(2026);
  return Array.from({ length: 100 }, (_, index) => {
    const won = next() < 0.56;
    const rounds = 19 + Math.floor(next() * 8);
    const kills = Math.round(rounds * (0.62 + next() * 0.32) * (won ? 1.1 : 0.9));
    const deaths = Math.round(rounds * (0.55 + next() * 0.2) * (won ? 0.85 : 1.1));
    const losing = 4 + Math.floor(next() * 9);
    return {
      id: `sample-${String(index)}`,
      finishedAt: Date.UTC(2026, 10, 30) - index * 5 * HOUR,
      map: MAPS[index % MAPS.length] ?? "de_mirage",
      won,
      teamScore: won ? 13 : losing,
      opponentScore: won ? losing : 13,
      rounds,
      kills,
      deaths,
      assists: Math.round(next() * 7),
      adr: 62 + next() * 40,
      hsPercent: 38 + next() * 24,
      mvps: Math.round(next() * (won ? 5 : 3)),
      rating: 0.75 + next() * 0.6,
    };
  });
};

// The player the preview shows before a real one is found
export const SAMPLE_SNAPSHOT: Snapshot = {
  id: "00000000-0000-4000-8000-000000000000",
  nickname: "nickname",
  avatar: null,
  country: "ua",
  elo: 1684,
  level: 8,
  region: "EU",
  ranking: 15_204,
  countryRanking: 312,
  matches: sampleMatches(),
};

// A good evening for the sample player: three wins, a loss, four places up
export const SAMPLE_SESSION: SessionRecord = {
  change: 32,
  wins: 3,
  losses: 1,
  rankChange: 4,
  trend: [1652, 1671, 1643, 1663, 1684],
};
