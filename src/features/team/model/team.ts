import { parsePlayerId } from "@/features/player/model/ids";
import { levelForElo } from "@/features/player/model/levels";
import type { Snapshot } from "@/features/player/model/types";
import { dayStart } from "@/features/widget/model/session";
import {
  DEFAULT_SETTINGS,
  readSettings,
  writeSettings,
  type StatKey,
  type WidgetSettings,
} from "@/features/widget/model/settings";
import { averages, toneOf, type StatValue, type Tone } from "@/features/widget/model/stats";
import type { Locale } from "@/shared/i18n/locales";

export const TEAM_LAYOUTS = ["list", "row", "compact"] as const;
export const TEAM_PARTS = ["average", "avatar", "flag", "rank", "form", "today", "stats"] as const;
export const TEAM_SORTS = ["elo", "order"] as const;

// How many players a team widget holds, and how many stats each shows
export const MAX_MEMBERS = 5;
export const MEMBER_STATS = 3;

// How many latest results each player shows
const MEMBER_FORM = 5;

export type TeamLayout = (typeof TEAM_LAYOUTS)[number];
export type TeamPart = (typeof TEAM_PARTS)[number];
export type TeamSort = (typeof TEAM_SORTS)[number];

// A team widget: its players, layout, parts and order, and the look of a widget
export interface TeamSettings {
  players: string[];
  layout: TeamLayout;
  parts: readonly TeamPart[];
  sort: TeamSort;
  look: WidgetSettings;
}

export const DEFAULT_TEAM: TeamSettings = {
  players: [],
  layout: "list",
  parts: ["average", "avatar", "flag", "form", "today", "stats"],
  sort: "elo",
  look: { ...DEFAULT_SETTINGS, stats: ["kd", "adr"] },
};

// Whether a value is one of a list
const oneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  (list as readonly unknown[]).includes(value);

// The player ids of a link: real ids, each once, no more than a team holds
export const parsePlayers = (value: string | null): string[] =>
  [
    ...new Set(
      (value ?? "")
        .split(",")
        .map((entry) => parsePlayerId(entry))
        .filter((id): id is string => id !== null),
    ),
  ].slice(0, MAX_MEMBERS);

// The team settings of a link; the look is read the way a widget reads it
export const readTeam = (params: URLSearchParams): TeamSettings => {
  const layout = params.get("team");
  const sort = params.get("sort");
  const show = params.get("cols");
  const parts = new Set((show ?? "").split(",").map((entry) => entry.trim()));
  return {
    players: parsePlayers(params.get("players")),
    layout: oneOf(TEAM_LAYOUTS, layout) ? layout : DEFAULT_TEAM.layout,
    parts: show === null ? DEFAULT_TEAM.parts : TEAM_PARTS.filter((part) => parts.has(part)),
    sort: oneOf(TEAM_SORTS, sort) ? sort : DEFAULT_TEAM.sort,
    look: params.has("stats") ? readSettings(params) : { ...readSettings(params), stats: DEFAULT_TEAM.look.stats },
  };
};

// Every team setting spelt out, the players first
export const writeTeam = (team: TeamSettings): URLSearchParams =>
  new URLSearchParams([
    ["players", team.players.join(",")],
    ["team", team.layout],
    ["cols", team.parts.join(",")],
    ["sort", team.sort],
    ...writeSettings(team.look),
  ]);

// The overlay address of a team in a language
export const teamHref = (origin: string, locale: Locale, team: TeamSettings): string =>
  `${origin}/overlay/${locale}/team?${writeTeam(team).toString().replaceAll("%2C", ",")}`;

// Whether a team shows a part
export const showsPart = (team: Pick<TeamSettings, "parts">, part: TeamPart): boolean => team.parts.includes(part);

// A team the preview shows before any player is found: the sample and two friends
export const sampleTeam = (sample: Snapshot): Snapshot[] => [
  sample,
  {
    ...sample,
    id: `${sample.id}-2`,
    nickname: "teammate",
    elo: 2140,
    level: 9,
    country: "pl",
    matches: sample.matches.slice(3),
  },
  {
    ...sample,
    id: `${sample.id}-3`,
    nickname: "friend",
    elo: 1320,
    level: 6,
    country: "de",
    matches: sample.matches.slice(7),
  },
];

// One player as a team widget draws them
export interface MemberView {
  id: string;
  nickname: string;
  avatar: string | null;
  country: string | null;
  level: number;
  elo: number;
  ranking: number | null;
  region: string | null;
  form: Array<{ id: string; won: boolean }>;
  today: { wins: number; losses: number };
  stats: Array<{ key: StatKey; value: StatValue; tone: Tone }>;
}

// Everything a team widget shows: the players and their averages
export interface TeamView {
  members: MemberView[];
  average: { elo: number; level: number } | null;
}

// One player's view: level, ELO, place, latest results, today and the chosen stats
const memberOf = (snapshot: Snapshot, look: WidgetSettings, start: number): MemberView => {
  const totals = averages(snapshot.matches, look.window);
  const today = snapshot.matches.filter((match) => match.finishedAt >= start);
  const wins = today.filter((match) => match.won).length;
  return {
    id: snapshot.id,
    nickname: snapshot.nickname,
    avatar: snapshot.avatar,
    country: snapshot.country,
    level: snapshot.level > 0 ? snapshot.level : levelForElo(snapshot.elo).level,
    elo: snapshot.elo,
    ranking: snapshot.ranking,
    region: snapshot.region,
    form: snapshot.matches.slice(0, MEMBER_FORM).map((match) => ({ id: match.id, won: match.won })),
    today: { wins, losses: today.length - wins },
    stats: look.stats
      .slice(0, MEMBER_STATS)
      .map((key) => ({ key, value: totals[key], tone: toneOf(key, totals[key]) })),
  };
};

// A team's view: players by ELO or in order, their average; no moment, no today
export const teamView = (snapshots: readonly Snapshot[], team: TeamSettings, now: number): TeamView => {
  const start = now > 0 ? dayStart(now) : Number.POSITIVE_INFINITY;
  const members = snapshots.map((snapshot) => memberOf(snapshot, team.look, start));
  const sorted = team.sort === "elo" ? members.toSorted((a, b) => b.elo - a.elo) : members;
  const elo =
    members.length > 0 ? Math.round(members.reduce((sum, member) => sum + member.elo, 0) / members.length) : 0;
  return {
    members: sorted,
    average: members.length > 0 ? { elo, level: levelForElo(elo).level } : null,
  };
};
