import { describe, expect, it } from "vitest";

import type { MatchLine, Snapshot } from "@/features/player/model/types";
import { i18nFor } from "@/test/render";

import { CHAT_LIMIT, chatReply, dayOf, dayStartIn, parseChatKind, parseTimeZone } from "./day";

const HOUR = 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 4, 9, 30, 15, 250);

// A match that finished some hours before now on a map
const match = (hoursAgo: number, won: boolean, map = "de_mirage"): MatchLine => ({
  id: `m-${String(hoursAgo)}`,
  finishedAt: NOW - hoursAgo * HOUR,
  map,
  won,
  teamScore: won ? 13 : 9,
  opponentScore: won ? 9 : 13,
  rounds: 22,
  kills: 20,
  deaths: 16,
  assists: 4,
  adr: 82,
  hsPercent: 48,
  mvps: 3,
  rating: 1.1,
});

// A player with the matches of a test
const player = (matches: MatchLine[], nickname = "anna"): Snapshot => ({
  id: "p1",
  nickname,
  avatar: null,
  country: "ua",
  elo: 2450,
  level: 10,
  region: "EU",
  ranking: 812,
  countryRanking: 21,
  matches,
});

describe("time zones", () => {
  it("keeps a zone the server knows and falls back to UTC", () => {
    expect(parseTimeZone("Europe/Kyiv")).toBe("Europe/Kyiv");
    expect(parseTimeZone("Mars/Olympus")).toBe("UTC");
    expect(parseTimeZone(null)).toBe("UTC");
    expect(parseTimeZone("")).toBe("UTC");
  });

  it("finds the local midnight of a moment", () => {
    expect(dayStartIn("UTC", NOW)).toBe(Date.UTC(2026, 11, 4));
    expect(dayStartIn("Europe/Kyiv", NOW)).toBe(Date.UTC(2026, 11, 3, 22));
    expect(dayStartIn("America/New_York", NOW)).toBe(Date.UTC(2026, 11, 4, 5));
  });
});

describe("dayOf", () => {
  it("takes the matches since the start with their record", () => {
    const day = dayOf([match(1, true), match(2, false), match(3, true), match(30, false)], NOW - 10 * HOUR);
    expect(day).toMatchObject({ wins: 2, losses: 1 });
    expect(day.matches).toHaveLength(3);
  });
});

describe("chatReply", () => {
  it("says the ELO, today's record, the averages and the best map in the language", () => {
    const matches = [match(1, true), match(2, false), match(3, true), match(30, true, "de_nuke")];
    const uk = i18nFor("uk");
    const reply = chatReply(player(matches), dayOf(matches, NOW - 10 * HOUR), uk);
    expect(reply).toBe(
      `anna: ${uk.format.integer(2450)} ELO, рівень 10 · № 812 EU · сьогодні 2 перемоги, 1 поразка · ` +
        "останні 4: K/D 1,25, ADR 82,0, HS 48% · найкраща мапа Mirage 67%",
    );
  });

  it("says when there was no match today and when there were none at all", () => {
    const old = [match(40, true)];
    expect(chatReply(player(old), dayOf(old, NOW - HOUR), i18nFor("en"))).toBe(
      "anna: 2,450 ELO, level 10 · #812 EU · no matches today yet · last 1: K/D 1.25, ADR 82.0, HS 48%",
    );
    expect(chatReply({ ...player([]), ranking: null }, dayOf([], NOW), i18nFor("en"))).toBe(
      "anna: 2,450 ELO, level 10 · no matches today yet",
    );
  });

  it("answers the other commands: today, the last match, the stats and the places", () => {
    const matches = [match(1, true), match(2, false), match(30, true)];
    const day = dayOf(matches, NOW - 10 * HOUR);
    const en = i18nFor("en");
    expect(chatReply(player(matches), day, en, "today")).toBe("anna today: 1 win, 1 loss · K/D 1.25, ADR 82.0");
    expect(chatReply(player(matches), dayOf(matches, NOW), en, "today")).toBe("anna has played no match today yet");
    expect(chatReply(player(matches), day, en, "last")).toBe(
      "anna, last match: Mirage 13:9, won · K/A/D 20/4/16 · ADR 82.0",
    );
    expect(chatReply(player(matches), day, en, "stats")).toBe(
      "anna, last 3: K/D 1.25, ADR 82.0, HS 48%, win rate 67%, rating 1.10",
    );
    expect(chatReply(player(matches), day, en, "rank")).toBe("anna: 2,450 ELO, level 10 · #812 EU · Ukraine #21");
    expect(chatReply(player([]), dayOf([], NOW), en, "last")).toBe("anna has no 5v5 matches on FACEIT yet");
    expect(chatReply(player([]), dayOf([], NOW), en, "stats")).toBe("anna has no 5v5 matches on FACEIT yet");
  });

  it("reads the command of a link and falls back to the full answer", () => {
    expect(parseChatKind("today")).toBe("today");
    expect(parseChatKind("nope")).toBe("elo");
    expect(parseChatKind(null)).toBe("elo");
  });

  it("keeps a reply short enough for a chat bot", () => {
    const reply = chatReply(player([], "x".repeat(500)), dayOf([], NOW), i18nFor("en"));
    expect(reply).toHaveLength(CHAT_LIMIT);
    expect(reply.endsWith("…")).toBe(true);
  });
});
