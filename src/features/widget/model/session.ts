import type { MatchLine, Snapshot } from "@/features/player/model/types";
import { field } from "@/shared/lib/field";

import type { Count } from "./settings";

// A session ends after two hours without a match or the widget open
export const SESSION_GAP = 2 * 60 * 60 * 1000;

// Where a browser keeps a session: one for a stream, one for a day
export const sessionKey = (playerId: string, count: Count = "stream"): string =>
  count === "stream" ? `faceit-widget/session/${playerId}` : `faceit-widget/${count}/${playerId}`;

// The local midnight that began the day of a moment
export const dayStart = (now: number): number => new Date(now).setHours(0, 0, 0, 0);

// How many ELO values a session keeps for its chart
export const TREND_POINTS = 40;

// A session: its start, first ELO and place, the last look and the ELO trail
export interface Session {
  playerId: string;
  startedAt: number;
  startElo: number;
  startRanking: number | null;
  seenAt: number;
  points: number[];
}

// What a session did: ELO change, record, places won and the ELO trail
export interface SessionRecord {
  change: number;
  wins: number;
  losses: number;
  rankChange: number | null;
  trend: number[];
}

// Whether a value is a finite number
const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

// A stored session, or null for anything else
export const parseSession = (raw: string | null): Session | null => {
  try {
    const value: unknown = JSON.parse(raw ?? "null");
    const [playerId, startedAt, startElo, seenAt, startRanking, points] = [
      "playerId",
      "startedAt",
      "startElo",
      "seenAt",
      "startRanking",
      "points",
    ].map((key) => field(value, key));
    if (typeof playerId !== "string" || !isNumber(startedAt) || !isNumber(startElo) || !isNumber(seenAt)) return null;
    return {
      playerId,
      startedAt,
      startElo,
      startRanking: isNumber(startRanking) ? startRanking : null,
      seenAt,
      points: Array.isArray(points) ? points.filter(isNumber).slice(-TREND_POINTS) : [],
    };
  } catch {
    return null;
  }
};

// A new session from the current ELO and place
export const startSession = (snapshot: Pick<Snapshot, "id" | "elo" | "ranking">, now: number): Session => ({
  playerId: snapshot.id,
  startedAt: now,
  startElo: snapshot.elo,
  startRanking: snapshot.ranking,
  seenAt: now,
  points: [],
});

// A session that has just looked again, with the ELO noted when it moved
const looked = (session: Session, elo: number, now: number): Session => {
  const last = session.points.at(-1) ?? session.startElo;
  const points = elo === last ? session.points : [...session.points, elo].slice(-TREND_POINTS);
  return { ...session, seenAt: now, points };
};

// The matches of a session, newest first
const sessionMatches = (session: Session, matches: readonly MatchLine[]) =>
  matches.filter((match) => match.finishedAt >= session.startedAt);

// The stored session while it goes on, or a new one; a day starts at midnight
export const continueSession = (
  stored: Session | null,
  snapshot: Pick<Snapshot, "id" | "elo" | "ranking" | "matches">,
  now: number,
  gap: number = SESSION_GAP,
  count: Count = "stream",
): Session => {
  if (count === "today") {
    const start = dayStart(now);
    if (stored?.playerId === snapshot.id && stored.startedAt >= start) return looked(stored, snapshot.elo, now);
    return { ...startSession(snapshot, now), startedAt: start };
  }
  if (!stored || stored.playerId !== snapshot.id) return startSession(snapshot, now);
  const lastMatch = sessionMatches(stored, snapshot.matches)[0]?.finishedAt ?? 0;
  const lastActive = Math.max(stored.startedAt, lastMatch);
  if (now - stored.seenAt > gap || now - lastActive > gap) return startSession(snapshot, now);
  return looked(stored, snapshot.elo, now);
};

// The change, record, places won and ELO trail since a session began
export const sessionRecord = (
  session: Session,
  snapshot: Pick<Snapshot, "elo" | "ranking" | "matches">,
): SessionRecord => {
  const matches = sessionMatches(session, snapshot.matches);
  const wins = matches.filter((match) => match.won).length;
  const trail = [session.startElo, ...session.points];
  return {
    change: snapshot.elo - session.startElo,
    wins,
    losses: matches.length - wins,
    rankChange:
      session.startRanking === null || snapshot.ranking === null ? null : session.startRanking - snapshot.ranking,
    trend: trail.at(-1) === snapshot.elo ? trail : [...trail, snapshot.elo],
  };
};

// The session a browser keeps for a player
export const loadSession = (playerId: string, count: Count = "stream"): Session | null => {
  try {
    return parseSession(localStorage.getItem(sessionKey(playerId, count)));
  } catch {
    return null;
  }
};

// Keeps a session in the browser; a full or blocked storage only costs the memory
export const saveSession = (session: Session, count: Count = "stream"): void => {
  try {
    localStorage.setItem(sessionKey(session.playerId, count), JSON.stringify(session));
  } catch {
    return;
  }
};
