import { levelForElo, levelProgress } from "@/features/player/model/levels";
import type { MatchLine, Snapshot } from "@/features/player/model/types";

import type { SessionRecord } from "./session";
import type { StatKey, WidgetSettings } from "./settings";
import { averages, toneOf, type StatValue, type Tone } from "./stats";

// The places of a region that make a level 10 player a Challenger
const CHALLENGER_PLACES = 1000;

// Everything one widget shows, ready to draw
export interface WidgetView {
  nickname: string;
  avatar: string | null;
  country: string | null;
  level: number;
  elo: number;
  region: string | null;
  ranking: number | null;
  countryRanking: number | null;
  challenger: boolean;
  progress: { share: number; next: number | null; toNext: number | null; above: number | null };
  session: SessionRecord | null;
  goal: { target: number; left: number; share: number; reached: boolean } | null;
  recent: Array<{ id: string; won: boolean }>;
  last: Pick<MatchLine, "map" | "won" | "teamScore" | "opponentScore" | "kills" | "assists" | "deaths"> | null;
  stats: Array<{ key: StatKey; value: StatValue; tone: Tone }>;
}

// The view of a player for the chosen settings and the session so far
export const buildView = (snapshot: Snapshot, settings: WidgetSettings, session: SessionRecord | null): WidgetView => {
  const progress = levelProgress(snapshot.elo);
  const totals = averages(snapshot.matches, settings.window);
  const [latest] = snapshot.matches;
  return {
    nickname: snapshot.nickname,
    avatar: snapshot.avatar,
    country: snapshot.country,
    level: snapshot.level > 0 ? snapshot.level : levelForElo(snapshot.elo).level,
    elo: snapshot.elo,
    region: snapshot.region,
    ranking: snapshot.ranking,
    countryRanking: snapshot.countryRanking,
    challenger: snapshot.ranking !== null && snapshot.ranking <= CHALLENGER_PLACES && snapshot.elo > 2000,
    progress: {
      share: progress.progress,
      next: progress.next?.level ?? null,
      toNext: progress.eloToNext,
      above: progress.next ? null : Math.max(snapshot.elo - progress.current.min, 0),
    },
    session,
    goal: {
      target: settings.goal,
      left: Math.max(settings.goal - snapshot.elo, 0),
      share: Math.min(Math.max(snapshot.elo / settings.goal, 0), 1),
      reached: snapshot.elo >= settings.goal,
    },
    recent: snapshot.matches.slice(0, settings.recent).map((match) => ({ id: match.id, won: match.won })),
    last: latest
      ? {
          map: latest.map,
          won: latest.won,
          teamScore: latest.teamScore,
          opponentScore: latest.opponentScore,
          kills: latest.kills,
          assists: latest.assists,
          deaths: latest.deaths,
        }
      : null,
    stats: settings.stats.map((key) => ({ key, value: totals[key], tone: toneOf(key, totals[key]) })),
  };
};
