import { field } from "@/shared/lib/field";

import { matchRating } from "../model/rating";
import type { MatchLine, Profile } from "../model/types";

const GAME_MODE = "5v5";
const IMAGE_HOSTS = new Set(["distribution.faceit-cdn.net", "assets.faceit-cdn.net"]);

// An unknown value as a list, or an empty one
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value.map((entry: unknown) => entry) : []);

// An unknown value as text
const text = (value: unknown): string => {
  if (typeof value === "string") return value;
  return typeof value === "number" && Number.isFinite(value) ? String(value) : "";
};

// A number or numeric text, or null
const optionalNumber = (value: unknown): number | null => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string" || value.trim() === "") return null;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
};

// A number or numeric text, or 0
const number = (value: unknown): number => optionalNumber(value) ?? 0;

// An image address from the FACEIT CDN, or null for any other host
const imageUrl = (value: unknown): string | null => {
  if (typeof value !== "string" || value === "") return null;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && IMAGE_HOSTS.has(parsed.hostname) ? parsed.href : null;
  } catch {
    return null;
  }
};

// The CS2 profile of a player, or null without an id, a nickname or CS2
export const parseProfile = (raw: unknown): Profile | null => {
  const id = text(field(raw, "player_id"));
  const nickname = text(field(raw, "nickname"));
  const cs2 = field(field(raw, "games"), "cs2");
  if (id === "" || nickname === "" || cs2 === undefined) return null;
  const country = text(field(raw, "country")).trim().toLowerCase();
  const region = text(field(cs2, "region"));
  return {
    id,
    nickname,
    avatar: imageUrl(field(raw, "avatar")),
    country: /^[a-z]{2}$/u.test(country) ? country : null,
    elo: number(field(cs2, "faceit_elo")),
    level: number(field(cs2, "skill_level")),
    region: /^[A-Za-z]{2,4}$/u.test(region) ? region.toUpperCase() : null,
  };
};

// Whether a player exists but has never played CS2 on FACEIT
export const lacksCs2 = (raw: unknown): boolean =>
  text(field(raw, "player_id")) !== "" && field(field(raw, "games"), "cs2") === undefined;

// The player's score and the opponent's from the FACEIT score text
const scores = (stats: unknown, won: boolean): { teamScore: number; opponentScore: number } => {
  const parts = text(field(stats, "Score"))
    .split("/")
    .flatMap((part) => {
      const value = optionalNumber(part.trim());
      return value === null ? [] : [value];
    });
  const [first = 0, second = 0] = parts;
  const teamScore =
    optionalNumber(field(stats, "Final Score")) ?? (won ? Math.max(first, second) : Math.min(first, second));
  return { teamScore, opponentScore: first === teamScore ? second : first };
};

// One 5v5 match from FACEIT statistics, or null for other modes
export const parseMatch = (stats: unknown): MatchLine | null => {
  const id = text(field(stats, "Match Id"));
  const finishedAt = optionalNumber(field(stats, "Match Finished At"));
  if (id === "" || finishedAt === null || text(field(stats, "Game Mode")) !== GAME_MODE) return null;
  const rounds = {
    rounds: number(field(stats, "Rounds")),
    kills: number(field(stats, "Kills")),
    deaths: number(field(stats, "Deaths")),
    doubleKills: number(field(stats, "Double Kills")),
    tripleKills: number(field(stats, "Triple Kills")),
    quadroKills: number(field(stats, "Quadro Kills")),
    pentaKills: number(field(stats, "Penta Kills")),
  };
  const won = text(field(stats, "Result")) === "1";
  const map = text(field(stats, "Map")).trim().toLowerCase();
  return {
    id,
    finishedAt,
    map: /^[a-z0-9_]{1,32}$/u.test(map) ? map : "",
    won,
    ...scores(stats, won),
    rounds: rounds.rounds,
    kills: rounds.kills,
    deaths: rounds.deaths,
    assists: number(field(stats, "Assists")),
    adr: number(field(stats, "ADR")),
    hsPercent: number(field(stats, "Headshots %")),
    mvps: number(field(stats, "MVPs")),
    rating: Math.round(matchRating(rounds) * 1000) / 1000,
  };
};

// Valid 5v5 matches without duplicates, newest first
export const parseMatches = (raw: unknown): MatchLine[] => {
  const seen = new Set<string>();
  const matches: MatchLine[] = [];
  for (const item of list(field(raw, "items"))) {
    const match = parseMatch(field(item, "stats"));
    if (!match || seen.has(match.id)) continue;
    seen.add(match.id);
    matches.push(match);
  }
  return matches.toSorted((a, b) => b.finishedAt - a.finishedAt);
};

// The region ranking of a player
export const parseRanking = (raw: unknown): number | null => {
  const position = optionalNumber(field(raw, "position"));
  return position !== null && position > 0 ? position : null;
};
