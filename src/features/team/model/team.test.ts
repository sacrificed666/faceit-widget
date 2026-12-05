import { describe, expect, it } from "vitest";

import { SAMPLE_SNAPSHOT } from "@/features/widget/model/sample";
import { dayStart } from "@/features/widget/model/session";

import {
  DEFAULT_TEAM,
  parsePlayers,
  readTeam,
  sampleTeam,
  showsPart,
  teamHref,
  teamView,
  writeTeam,
  type TeamSettings,
} from "./team";

const A = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";
const B = "0b7d1c2e-5a4f-4e3b-9c8d-000000000002";
const LATEST = SAMPLE_SNAPSHOT.matches[0]?.finishedAt ?? 0;

describe("team links", () => {
  it("keeps real ids once each and no more than five", () => {
    const ids = Array.from({ length: 7 }, (_, index) => A.replace(/1$/u, String(index + 1)));
    expect(parsePlayers(`${A},${A.toUpperCase()}, nope ,${B}`)).toEqual([A, B]);
    expect(parsePlayers(ids.join(","))).toHaveLength(5);
    expect(parsePlayers(null)).toEqual([]);
  });

  it("writes and reads every choice, the look as a widget reads it", () => {
    const team: TeamSettings = {
      players: [A, B],
      layout: "row",
      parts: ["avatar", "today"],
      sort: "order",
      look: { ...DEFAULT_TEAM.look, theme: "light", label: "Stack", stats: ["hs"] },
    };
    const read = readTeam(writeTeam(team));
    expect(read).toEqual(team);
    expect(teamHref("https://widget.example", "uk", team)).toMatch(
      new RegExp(
        `^https://widget.example/overlay/uk/team\\?players=${A},${B}&team=row&cols=avatar,today&sort=order&`,
        "u",
      ),
    );
  });

  it("falls back to the team defaults for anything broken or missing", () => {
    const read = readTeam(new URLSearchParams("team=grid&sort=random&cols=nothing,today"));
    expect(read).toMatchObject({ layout: "list", sort: "elo", parts: ["today"], players: [] });
    expect(readTeam(new URLSearchParams()).look.stats).toEqual(["kd", "adr"]);
    expect(readTeam(new URLSearchParams()).parts).toEqual(DEFAULT_TEAM.parts);
    expect(showsPart(DEFAULT_TEAM, "average")).toBe(true);
    expect(showsPart(DEFAULT_TEAM, "rank")).toBe(false);
  });
});

describe("teamView", () => {
  const team = sampleTeam(SAMPLE_SNAPSHOT);

  it("sorts the players by ELO and works out the team average", () => {
    const view = teamView(team, { ...DEFAULT_TEAM, players: [] }, LATEST);
    expect(view.members.map((member) => member.nickname)).toEqual(["teammate", "nickname", "friend"]);
    expect(view.average).toEqual({ elo: 1715, level: 8 });
    expect(view.members[1]?.stats.map((stat) => stat.key)).toEqual(["kd", "adr"]);
    expect(view.members[1]?.form).toHaveLength(5);
  });

  it("keeps the order of the link and counts today from local midnight", () => {
    const view = teamView(team, { ...DEFAULT_TEAM, sort: "order" }, LATEST);
    expect(view.members.map((member) => member.nickname)).toEqual(["nickname", "teammate", "friend"]);
    const today = SAMPLE_SNAPSHOT.matches.filter((match) => match.finishedAt >= dayStart(LATEST));
    expect((view.members[0]?.today.wins ?? 0) + (view.members[0]?.today.losses ?? 0)).toBe(today.length);
    expect(teamView(team, DEFAULT_TEAM, 0).members[0]?.today).toEqual({ wins: 0, losses: 0 });
  });

  it("finds a level for a player without one and has no average without players", () => {
    const [first] = team;
    if (!first) throw new Error("no sample");
    expect(teamView([{ ...first, level: 0, elo: 2500 }], DEFAULT_TEAM, LATEST).members[0]?.level).toBe(10);
    expect(teamView([], DEFAULT_TEAM, LATEST)).toEqual({ members: [], average: null });
  });
});
