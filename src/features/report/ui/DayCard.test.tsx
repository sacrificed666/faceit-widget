import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { MatchLine, Snapshot } from "@/features/player/model/types";
import { i18nFor } from "@/test/render";

import { dayOf } from "../model/day";
import DayCard from "./DayCard";

const NOW = Date.UTC(2026, 11, 4, 20);

// A match some hours before now
const match = (hoursAgo: number, won: boolean): MatchLine => ({
  id: `m-${String(hoursAgo)}`,
  finishedAt: NOW - hoursAgo * 3_600_000,
  map: "de_inferno",
  won,
  teamScore: won ? 13 : 7,
  opponentScore: won ? 7 : 13,
  rounds: 20,
  kills: 18,
  deaths: 12,
  assists: 5,
  adr: 90,
  hsPercent: 55,
  mvps: 4,
  rating: 1.2,
});

const SNAPSHOT: Snapshot = {
  id: "p1",
  nickname: "anna",
  avatar: null,
  country: "ua",
  elo: 2450,
  level: 10,
  region: "EU",
  ranking: 812,
  countryRanking: 21,
  matches: [match(1, true), match(2, false), ...Array.from({ length: 12 }, (_, index) => match(30 + index, true))],
};

describe("DayCard", () => {
  it("draws today's record and matches when there are some", () => {
    const { container } = render(
      <DayCard snapshot={SNAPSHOT} day={dayOf(SNAPSHOT.matches, NOW - 5 * 3_600_000)} date="4 Dec" i18n={i18nFor()} />,
    );
    expect(container).toHaveTextContent("Today");
    expect(container).toHaveTextContent("1 win");
    expect(container).toHaveTextContent("1 loss");
    expect(container).toHaveTextContent("13:7");
    expect(container).toHaveTextContent("4 Dec");
  });

  it("falls back to the last ten matches on a day without any", () => {
    const { container } = render(
      <DayCard snapshot={SNAPSHOT} day={dayOf(SNAPSHOT.matches, NOW)} date="4 Dec" i18n={i18nFor("uk")} />,
    );
    expect(container).toHaveTextContent("Останні 10 матчів");
    expect(container).toHaveTextContent("9 перемог");
    expect(container.textContent?.match(/Inferno/gu)).toHaveLength(5);
  });
});
