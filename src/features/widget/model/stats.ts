import type { MatchLine } from "@/features/player/model/types";
import type { Formatter } from "@/shared/lib/format";

import { mapName } from "./maps";
import type { StatKey } from "./settings";

// The map won most often in the window, with its share of wins
export interface BestMap {
  map: string;
  share: number;
  played: number;
}

// A stat: one number, kills with assists and deaths, a map, or nothing to say
export type StatValue = number | readonly [kills: number, assists: number, deaths: number] | BestMap | null;

export type Averages = Readonly<Record<StatKey, StatValue>>;

export type Tone = "good" | "bad" | null;

// Where a stat turns green and where it turns red; streaks follow their sign
const MARKS: Readonly<Partial<Record<StatKey, { good: number; bad: number }>>> = {
  kd: { good: 1.1, bad: 0.9 },
  kad: { good: 1.1, bad: 0.9 },
  adr: { good: 85, bad: 70 },
  wr: { good: 55, bad: 45 },
  kr: { good: 0.8, bad: 0.65 },
  kills: { good: 20, bad: 14 },
  rating: { good: 1.1, bad: 0.9 },
  mvps: { good: 3, bad: 1.5 },
};

// The sum of one number over the matches
const sum = (matches: readonly MatchLine[], pick: (match: MatchLine) => number): number =>
  matches.reduce((total, match) => total + pick(match), 0);

// A share, or null when there is nothing to divide by
const ratio = (top: number, bottom: number): number | null => (bottom > 0 ? top / bottom : null);

// The current run of wins or losses: above zero for wins, below for losses
export const streakOf = (matches: readonly MatchLine[]): number | null => {
  const [latest] = matches;
  if (!latest) return null;
  const run = matches.findIndex((match) => match.won !== latest.won);
  const length = run === -1 ? matches.length : run;
  return latest.won ? length : -length;
};

// The map with the best share of wins among maps played often enough to count
export const bestMap = (matches: readonly MatchLine[]): BestMap | null => {
  const tallies = new Map<string, { won: number; played: number }>();
  for (const match of matches) {
    if (!match.map) continue;
    const tally = tallies.get(match.map) ?? { won: 0, played: 0 };
    tallies.set(match.map, { won: tally.won + (match.won ? 1 : 0), played: tally.played + 1 });
  }
  const enough = Math.max(3, Math.ceil(matches.length / 5));
  const maps = [...tallies]
    .filter(([, tally]) => tally.played >= enough)
    .map(([map, tally]) => ({ map, share: (tally.won / tally.played) * 100, played: tally.played }))
    .toSorted((a, b) => b.share - a.share || b.played - a.played);
  return maps[0] ?? null;
};

// The averages of the latest matches, weighted by rounds and kills
export const averages = (all: readonly MatchLine[], window: number): Averages => {
  const matches = all.slice(0, window);
  const count = matches.length;
  const kills = sum(matches, (match) => match.kills);
  const rounds = sum(matches, (match) => match.rounds);
  const deaths = sum(matches, (match) => match.deaths);
  const assists = sum(matches, (match) => match.assists);
  return {
    kd: deaths > 0 ? kills / deaths : kills > 0 ? kills : null,
    adr: ratio(
      sum(matches, (match) => match.adr * match.rounds),
      rounds,
    ),
    hs: ratio(
      sum(matches, (match) => match.hsPercent * match.kills),
      kills,
    ),
    wr: ratio(matches.filter((match) => match.won).length * 100, count),
    kr: ratio(kills, rounds),
    kills: ratio(kills, count),
    rating: ratio(
      sum(matches, (match) => match.rating),
      count,
    ),
    mvps: ratio(
      sum(matches, (match) => match.mvps),
      count,
    ),
    kad: count > 0 ? [kills / count, assists / count, deaths / count] : null,
    streak: streakOf(all),
    map: bestMap(matches),
  };
};

// Whether a stat holds a map rather than numbers
export const isBestMap = (value: StatValue): value is BestMap =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// Whether a stat is good, weak or in between; a streak is good while it wins
export const toneOf = (key: StatKey, value: StatValue): Tone => {
  if (value === null) return null;
  if (isBestMap(value)) return toneOf("wr", value.share);
  const number = typeof value === "number" ? value : value[2] > 0 ? value[0] / value[2] : value[0];
  if (key === "streak") return number > 0 ? "good" : "bad";
  const marks = MARKS[key];
  if (!marks) return null;
  if (number >= marks.good) return "good";
  return number < marks.bad ? "bad" : null;
};

// A stat written for the widget: ratios with two decimals, shares as percent
export const formatStat = (key: StatKey, value: StatValue, format: Formatter): string => {
  if (value === null) return "-";
  if (isBestMap(value)) return `${mapName(value.map)} ${format.percent(value.share, 0)}`;
  if (typeof value !== "number") return value.map((part) => format.integer(part)).join("/");
  if (key === "streak") return format.integer(Math.abs(value));
  if (key === "hs" || key === "wr") return format.percent(value, 0);
  if (key === "adr" || key === "kills" || key === "mvps") return format.decimal(value, 1);
  return format.decimal(value, 2);
};
