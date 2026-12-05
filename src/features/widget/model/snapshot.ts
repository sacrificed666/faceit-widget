import type { MatchLine, Snapshot } from "@/features/player/model/types";
import { field } from "@/shared/lib/field";

// Whether a value is a finite number
const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

// A text, null, or undefined when it is neither
const textOrNull = (value: unknown): string | null | undefined =>
  value === null || typeof value === "string" ? value : undefined;

// One number of a match, or NaN when it is missing
const numberOf = (value: unknown, key: string): number => {
  const number = field(value, key);
  return isNumber(number) ? number : Number.NaN;
};

// One match as the server sends it, or null
const readMatch = (value: unknown): MatchLine | null => {
  const id = field(value, "id");
  const won = field(value, "won");
  const map = field(value, "map");
  if (typeof id !== "string" || typeof won !== "boolean" || typeof map !== "string") return null;
  const match = {
    id,
    won,
    map,
    teamScore: numberOf(value, "teamScore"),
    opponentScore: numberOf(value, "opponentScore"),
    finishedAt: numberOf(value, "finishedAt"),
    rounds: numberOf(value, "rounds"),
    kills: numberOf(value, "kills"),
    deaths: numberOf(value, "deaths"),
    assists: numberOf(value, "assists"),
    adr: numberOf(value, "adr"),
    hsPercent: numberOf(value, "hsPercent"),
    mvps: numberOf(value, "mvps"),
    rating: numberOf(value, "rating"),
  };
  return Object.values(match).some((entry) => typeof entry === "number" && Number.isNaN(entry)) ? null : match;
};

// The snapshot in an answer of the server, or null when it is not one
export const readSnapshot = (body: unknown): Snapshot | null => {
  const id = field(body, "id");
  const nickname = field(body, "nickname");
  const elo = field(body, "elo");
  const level = field(body, "level");
  const avatar = textOrNull(field(body, "avatar"));
  const country = textOrNull(field(body, "country"));
  const region = textOrNull(field(body, "region"));
  const ranking = field(body, "ranking");
  const countryRanking = field(body, "countryRanking") ?? null;
  const rawMatches = field(body, "matches");
  if (typeof id !== "string" || typeof nickname !== "string" || !isNumber(elo) || !isNumber(level)) return null;
  if (avatar === undefined || country === undefined || region === undefined) return null;
  if (!(ranking === null || isNumber(ranking)) || !Array.isArray(rawMatches)) return null;
  if (!(countryRanking === null || isNumber(countryRanking))) return null;
  const matches = rawMatches.map((match: unknown) => readMatch(match));
  if (!matches.every((match) => match !== null)) return null;
  return { id, nickname, avatar, country, elo, level, region, ranking, countryRanking, matches };
};

// The problem an answer of the server names, or a generic one
export const readProblem = (body: unknown): string => {
  const error = field(body, "error");
  return typeof error === "string" ? error : "unreachable";
};
