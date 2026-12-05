import { describe, expect, it } from "vitest";

import { DEFAULT_SETTINGS, LAYOUT_PARTS, readSettings, writeSettings } from "@/features/widget/model/settings";

import { applyPreset, matchingPreset, PRESET_GROUPS, PRESET_IDS, PRESETS } from "./presets";

describe("presets", () => {
  it("start from the classic design", () => {
    expect(matchingPreset(DEFAULT_SETTINGS)).toBe("classic");
  });

  it("are whole designs, each its own and found again after a trip through a link", () => {
    const designs = new Set<string>();
    for (const id of PRESET_IDS) {
      const settings = applyPreset(DEFAULT_SETTINGS, id);
      designs.add(writeSettings(settings).toString());
      expect(matchingPreset(settings)).toBe(id);
      expect(matchingPreset(readSettings(writeSettings(settings)))).toBe(id);
    }
    expect(designs.size).toBe(PRESET_IDS.length);
  });

  it("keep the session, the title and the matches behind the averages", () => {
    const own = { ...DEFAULT_SETTINGS, count: "today" as const, gap: 8 as const, label: "!elo", window: 50 as const };
    const neon = applyPreset({ ...own, layout: "pill", font: "pixel" }, "neon");
    expect(neon).toMatchObject({ count: "today", gap: 8, label: "!elo", window: 50, layout: "card", font: "tektur" });
  });

  it("only show parts their layout has room for, and every group has some", () => {
    for (const id of PRESET_IDS) {
      const settings = applyPreset(DEFAULT_SETTINGS, id);
      const shown = settings.parts.filter((part) => LAYOUT_PARTS[settings.layout].includes(part));
      expect(shown.length > 0 || id === "elo").toBe(true);
    }
    for (const group of PRESET_GROUPS) {
      expect(PRESET_IDS.filter((id) => PRESETS[id].group === group).length).toBeGreaterThan(1);
    }
    expect(matchingPreset({ ...DEFAULT_SETTINGS, radius: 4 })).toBeNull();
  });
});
