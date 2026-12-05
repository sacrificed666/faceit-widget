import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS, readSettings, writeSettings } from "@/features/widget/model/settings";

import { applyKit, KIT_IDS, KITS, matchingKit } from "./kits";

describe("kits", () => {
  it("start from the defaults with the classic look", () => {
    expect(matchingKit(DEFAULT_SETTINGS)).toBe("classic");
  });

  it("change the look but keep the layout, the parts, the stats and the title", () => {
    const own = { ...DEFAULT_SETTINGS, layout: "bar" as const, stats: ["rating" as const], label: "!elo" };
    const neon = applyKit(own, "neon");
    expect(neon).toMatchObject({ accent: "22c3e6", border: "accent", font: "tektur", shadow: "glow", pattern: "grid" });
    expect(neon).toMatchObject({ layout: "bar", stats: ["rating"], label: "!elo" });
    expect(matchingKit(neon)).toBe("neon");
  });

  it("survive a trip through a link", () => {
    for (const id of KIT_IDS) {
      const look = applyKit(DEFAULT_SETTINGS, id);
      expect(matchingKit(readSettings(writeSettings(look)))).toBe(id);
    }
  });

  it("are told apart", () => {
    for (const id of KIT_IDS) expect(matchingKit(applyKit(DEFAULT_SETTINGS, id))).toBe(id);
    expect(matchingKit({ ...DEFAULT_SETTINGS, opacity: 55 })).toBeNull();
    expect(new Set(Object.values(KITS).map((look) => JSON.stringify(look))).size).toBe(KIT_IDS.length);
  });
});
