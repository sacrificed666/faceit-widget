import { describe, expect, it } from "vitest";

import { SAMPLE_SESSION, SAMPLE_SNAPSHOT } from "./sample";
import { DEFAULT_SETTINGS } from "./settings";
import { buildView } from "./view";

describe("buildView", () => {
  it("draws the level progress, the last five results and the chosen stats", () => {
    const view = buildView(SAMPLE_SNAPSHOT, { ...DEFAULT_SETTINGS, stats: ["rating", "kd"] }, SAMPLE_SESSION);
    expect(view.level).toBe(8);
    expect(view.progress).toEqual({ share: expect.closeTo(153 / 220, 5), next: 9, toNext: 67, above: null });
    expect(view.last).toMatchObject({ map: "de_mirage", won: SAMPLE_SNAPSHOT.matches[0]?.won });
    expect(view.recent).toHaveLength(5);
    expect(view.stats.map((stat) => stat.key)).toEqual(["rating", "kd"]);
    expect(view.stats.every((stat) => typeof stat.value === "number")).toBe(true);
    expect(view.session).toBe(SAMPLE_SESSION);
    expect(view).toMatchObject({ ranking: 15_204, countryRanking: 312, challenger: false });
  });

  it("names a Challenger among the best thousand of a region", () => {
    expect(buildView({ ...SAMPLE_SNAPSHOT, elo: 3100, ranking: 812 }, DEFAULT_SETTINGS, null).challenger).toBe(true);
    expect(buildView({ ...SAMPLE_SNAPSHOT, elo: 3100, ranking: 1001 }, DEFAULT_SETTINGS, null).challenger).toBe(false);
  });

  it("finds the level from the ELO when FACEIT leaves it out", () => {
    const view = buildView({ ...SAMPLE_SNAPSHOT, level: 0, elo: 2300, matches: [] }, DEFAULT_SETTINGS, null);
    expect(view.level).toBe(10);
    expect(view.progress).toEqual({ share: 1, next: null, toNext: null, above: 299 });
    expect(view.recent).toEqual([]);
    expect(view.last).toBeNull();
  });
});
