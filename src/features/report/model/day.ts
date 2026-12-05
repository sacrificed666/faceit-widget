import type { MatchLine, Snapshot } from "@/features/player/model/types";
import { mapName } from "@/features/widget/model/maps";
import { averages, bestMap, formatStat } from "@/features/widget/model/stats";
import type { Translate } from "@/shared/i18n/translate";
import type { Formatter } from "@/shared/lib/format";

// How many matches the chat reply and the card average over
export const REPORT_WINDOW = 20;

// How many matches the card lists, newest first
export const CARD_ROWS = 5;

// How long a chat reply may be: chat bots cut longer ones
export const CHAT_LIMIT = 400;

// Whether the server knows a time zone
const knownZone = (zone: string): boolean => {
  try {
    return new Intl.DateTimeFormat("en", { timeZone: zone }).resolvedOptions().timeZone !== "";
  } catch {
    return false;
  }
};

// A time zone from a link, or UTC when it is missing or unknown
export const parseTimeZone = (value: string | null): string => (value && knownZone(value) ? value : "UTC");

// The midnight that began the day of a moment in a time zone
export const dayStartIn = (timeZone: string, now: number): number => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hourCycle: "h23",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(now);
  // One part of the clock as a number
  const part = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((entry) => entry.type === type)?.value ?? 0);
  return now - ((part("hour") * 60 + part("minute")) * 60 + part("second")) * 1000 - (now % 1000);
};

// The matches of a day and their record
export interface Day {
  matches: MatchLine[];
  wins: number;
  losses: number;
}

// The matches played since a moment, newest first, with their record
export const dayOf = (matches: readonly MatchLine[], start: number): Day => {
  const played = matches.filter((match) => match.finishedAt >= start);
  const wins = played.filter((match) => match.won).length;
  return { matches: played, wins, losses: played.length - wins };
};

// The commands a chat bot can ask for, each with an answer of its own
export const CHAT_KINDS = ["elo", "today", "last", "stats", "rank"] as const;

export type ChatKind = (typeof CHAT_KINDS)[number];

// A command of a link, or the full !elo answer
export const parseChatKind = (value: string | null): ChatKind => CHAT_KINDS.find((kind) => kind === value) ?? "elo";

// The words and numbers a reply is written with
interface Writer {
  t: Translate;
  format: Formatter;
}

// A reply cut to what a chat bot prints
const fit = (parts: ReadonlyArray<string | null>): string => {
  const line = parts.filter((part) => part !== null).join(" · ");
  return line.length > CHAT_LIMIT ? `${line.slice(0, CHAT_LIMIT - 1)}…` : line;
};

// The nickname, ELO and level that open most replies
const head = (snapshot: Snapshot, { t, format }: Writer): string =>
  t("chat.head", { nickname: snapshot.nickname, elo: format.integer(snapshot.elo), level: snapshot.level });

// The place in the region, when FACEIT gave one
const regionPlace = (snapshot: Snapshot, { t }: Writer): string | null =>
  snapshot.ranking !== null && snapshot.region !== null
    ? t("widget.rank", { rank: snapshot.ranking, region: snapshot.region })
    : null;

// The full answer of !elo: ELO, level, place, today, averages and the best map
const eloReply = (snapshot: Snapshot, day: Day, writer: Writer): string => {
  const { t, format } = writer;
  const recent = snapshot.matches.slice(0, REPORT_WINDOW);
  const totals = averages(recent, REPORT_WINDOW);
  const best = bestMap(recent);
  return fit([
    head(snapshot, writer),
    regionPlace(snapshot, writer),
    day.matches.length > 0
      ? t("chat.today", {
          wins: t("widget.wins", { count: day.wins }),
          losses: t("widget.losses", { count: day.losses }),
        })
      : t("chat.none"),
    recent.length > 0
      ? t("chat.stats", {
          count: recent.length,
          kd: formatStat("kd", totals.kd, format),
          adr: formatStat("adr", totals.adr, format),
          hs: formatStat("hs", totals.hs, format),
        })
      : null,
    best ? t("chat.map", { map: `${mapName(best.map)} ${format.percent(best.share, 0)}` }) : null,
  ]);
};

// Today's wins and losses with the K/D and ADR of those matches
const todayReply = (snapshot: Snapshot, day: Day, { t, format }: Writer): string => {
  if (day.matches.length === 0) return fit([t("chat.today.none", { nickname: snapshot.nickname })]);
  const totals = averages(day.matches, day.matches.length);
  return fit([
    t("chat.today.head", {
      nickname: snapshot.nickname,
      wins: t("widget.wins", { count: day.wins }),
      losses: t("widget.losses", { count: day.losses }),
    }),
    `K/D ${formatStat("kd", totals.kd, format)}, ADR ${formatStat("adr", totals.adr, format)}`,
  ]);
};

// The last match: map, score, result, K/A/D and ADR
const lastReply = (snapshot: Snapshot, { t, format }: Writer): string => {
  const [last] = snapshot.matches;
  if (!last) return fit([t("chat.empty", { nickname: snapshot.nickname })]);
  return fit([
    t("chat.last", {
      nickname: snapshot.nickname,
      map: mapName(last.map) || "-",
      score: `${String(last.teamScore)}:${String(last.opponentScore)}`,
      result: t(last.won ? "chat.won" : "chat.lost"),
      kad: `${String(last.kills)}/${String(last.assists)}/${String(last.deaths)}`,
      adr: format.decimal(last.adr, 1),
    }),
  ]);
};

// The averages of the latest matches, more of them than !elo says
const statsReply = (snapshot: Snapshot, { t, format }: Writer): string => {
  const recent = snapshot.matches.slice(0, REPORT_WINDOW);
  if (recent.length === 0) return fit([t("chat.empty", { nickname: snapshot.nickname })]);
  const totals = averages(recent, REPORT_WINDOW);
  return fit([
    t("chat.stats.full", {
      nickname: snapshot.nickname,
      count: recent.length,
      kd: formatStat("kd", totals.kd, format),
      adr: formatStat("adr", totals.adr, format),
      hs: formatStat("hs", totals.hs, format),
      wr: formatStat("wr", totals.wr, format),
      rating: formatStat("rating", totals.rating, format),
    }),
  ]);
};

// The ELO and level with the places in the region and in the country
const rankReply = (snapshot: Snapshot, writer: Writer): string => {
  const { t, format } = writer;
  return fit([
    head(snapshot, writer),
    regionPlace(snapshot, writer),
    snapshot.countryRanking !== null && snapshot.country !== null
      ? t("chat.rank.country", {
          country: format.country(snapshot.country),
          rank: format.integer(snapshot.countryRanking),
        })
      : null,
  ]);
};

// The line a chat bot prints for a command
export const chatReply = (snapshot: Snapshot, day: Day, writer: Writer, kind: ChatKind = "elo"): string => {
  if (kind === "today") return todayReply(snapshot, day, writer);
  if (kind === "last") return lastReply(snapshot, writer);
  if (kind === "stats") return statsReply(snapshot, writer);
  if (kind === "rank") return rankReply(snapshot, writer);
  return eloReply(snapshot, day, writer);
};
