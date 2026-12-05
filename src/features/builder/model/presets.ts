import { DEFAULT_SETTINGS, type WidgetSettings } from "@/features/widget/model/settings";
import type { MessageKey } from "@/shared/i18n/translate";

import { KITS } from "./kits";

export const PRESET_GROUPS = ["cards", "bars", "compact", "text"] as const;

export const PRESET_IDS = [
  "classic",
  "pro",
  "neon",
  "session",
  "paper",
  "column",
  "ticker",
  "esports",
  "slim",
  "hud",
  "pill",
  "elo",
  "badge",
  "tile",
  "chips",
  "caption",
  "text",
  "killfeed",
  "statline",
] as const;

export type PresetGroup = (typeof PRESET_GROUPS)[number];
export type PresetId = (typeof PRESET_IDS)[number];

// The name of each preset
export const PRESET_NAMES: Readonly<Record<PresetId, MessageKey>> = {
  classic: "preset.classic",
  pro: "preset.pro",
  neon: "preset.neon",
  session: "preset.session",
  paper: "preset.paper",
  column: "preset.column",
  ticker: "preset.ticker",
  esports: "preset.esports",
  slim: "preset.slim",
  pill: "preset.pill",
  elo: "preset.elo",
  badge: "preset.badge",
  tile: "preset.tile",
  chips: "preset.chips",
  caption: "preset.caption",
  text: "preset.text",
  statline: "preset.statline",
  hud: "preset.hud",
  killfeed: "preset.killfeed",
};

// A whole design: all but the session, the title, the goal and the window
export type Design = Omit<WidgetSettings, "count" | "gap" | "label" | "window" | "goal">;

export interface Preset {
  group: PresetGroup;
  design: Partial<Design>;
}

// The design every preset starts from: the defaults, less the streamer's own
const { count: _count, gap: _gap, label: _label, window: _window, goal: _goal, ...BASE } = DEFAULT_SETTINGS;

// Effects most presets keep: flash, counting, capitals, rules, result card
const CALM = ["pulse", "count", "caps", "lines", "result"] as const;

// Complete designs: a layout, its parts and stats and a look, ready to use
export const PRESETS: Readonly<Record<PresetId, Preset>> = {
  classic: { group: "cards", design: {} },
  pro: {
    group: "cards",
    design: {
      ...KITS.mono,
      accent: "level",
      border: "side",
      shadow: "deep",
      radius: 6,
      font: "golos",
      figure: "large",
      parts: ["avatar", "name", "rank", "progress", "session", "recent", "stats"],
      effects: ["tint", ...CALM],
    },
  },
  neon: {
    group: "cards",
    design: {
      ...KITS.neon,
      parts: ["avatar", "name", "rank", "progress", "session", "recent", "stats"],
      stats: ["kd", "adr", "hs", "kr"],
      meter: "steps",
      effects: ["tint", ...CALM],
    },
  },
  session: {
    group: "cards",
    design: {
      ...KITS.ember,
      parts: ["avatar", "name", "progress", "session", "trend", "recent", "last"],
      recent: 10,
      meter: "steps",
      figure: "large",
    },
  },
  paper: {
    group: "cards",
    design: { ...KITS.paper, parts: ["avatar", "name", "rank", "country", "progress", "session", "recent", "stats"] },
  },
  column: {
    group: "cards",
    design: {
      ...KITS.glass,
      layout: "column",
      parts: ["avatar", "name", "rank", "country", "progress", "session", "recent", "stats"],
    },
  },
  ticker: {
    group: "bars",
    design: {
      ...KITS.classic,
      layout: "bar",
      radius: 32,
      font: "exo",
      meter: "steps",
      labels: "beside",
      parts: ["name", "progress", "stats"],
      stats: ["kd", "adr", "hs", "wr", "kr", "rating"],
    },
  },
  esports: {
    group: "bars",
    design: {
      ...KITS.ember,
      layout: "bar",
      fill: "solid",
      pattern: "carbon",
      radius: 2,
      accent: "f5b400",
      surface: "101010",
      parts: ["avatar", "name", "rank", "progress", "session", "last", "stats"],
      stats: ["kd", "adr", "rating"],
    },
  },
  slim: {
    group: "bars",
    design: {
      ...KITS.glass,
      layout: "bar",
      density: "compact",
      radius: 32,
      form: "dots",
      parts: ["name", "session", "recent"],
    },
  },
  pill: {
    group: "compact",
    design: { ...KITS.glass, layout: "pill", radius: 32, parts: ["rank", "country", "session"] },
  },
  elo: {
    group: "compact",
    design: { ...KITS.classic, layout: "pill", mark: "solid", figure: "large", radius: 32, parts: [] },
  },
  badge: { group: "compact", design: { ...KITS.classic, layout: "badge", parts: ["avatar", "name", "session"] } },
  tile: {
    group: "compact",
    design: {
      ...KITS.royal,
      layout: "tile",
      figure: "large",
      meter: "steps",
      form: "dots",
      parts: ["name", "rank", "progress", "session", "recent"],
    },
  },
  chips: {
    group: "compact",
    design: {
      ...KITS.arena,
      layout: "chips",
      radius: 10,
      parts: ["avatar", "name", "rank", "session", "stats"],
      stats: ["kd", "adr"],
    },
  },
  caption: {
    group: "text",
    design: {
      ...KITS.classic,
      layout: "line",
      fill: "solid",
      opacity: 80,
      radius: 32,
      parts: ["rank", "session", "last"],
    },
  },
  text: {
    group: "text",
    design: {
      ...KITS.clean,
      layout: "line",
      form: "dots",
      labels: "beside",
      parts: ["name", "session", "recent", "stats"],
      stats: ["kd", "adr"],
    },
  },
  hud: {
    group: "bars",
    design: {
      ...KITS.clean,
      layout: "bar",
      accent: "ecc560",
      ink: "ecc560",
      figure: "huge",
      labels: "beside",
      parts: ["name", "session", "stats"],
      stats: ["kd", "adr", "hs"],
      effects: ["pulse", "count", "caps", "result"],
    },
  },
  killfeed: {
    group: "text",
    design: {
      ...KITS.classic,
      layout: "line",
      fill: "solid",
      surface: "0a0c0e",
      opacity: 65,
      border: "accent",
      accent: "e5484d",
      shadow: "none",
      radius: 4,
      density: "compact",
      labels: "beside",
      parts: ["name", "session", "stats"],
      stats: ["kd", "hs"],
      effects: ["pulse", "count", "result"],
    },
  },
  statline: {
    group: "text",
    design: {
      ...KITS.mono,
      layout: "line",
      labels: "beside",
      parts: ["stats"],
      stats: ["kd", "adr", "hs", "wr", "rating"],
    },
  },
};

// The settings with a preset's design over them; session and title stay
export const applyPreset = (settings: WidgetSettings, id: PresetId): WidgetSettings => ({
  ...settings,
  ...BASE,
  ...PRESETS[id].design,
});

// Whether two values of a setting are the same, lists by their entries
const same = (a: unknown, b: unknown): boolean =>
  Array.isArray(a) && Array.isArray(b) ? a.join(",") === b.join(",") : a === b;

// The preset the settings are, if any
export const matchingPreset = (settings: WidgetSettings): PresetId | null => {
  // The full design of a preset, compared key by key
  const matches = (id: PresetId) => {
    const design = { ...BASE, ...PRESETS[id].design };
    return Object.entries(design).every(([key, value]) => same(Reflect.get(settings, key), value));
  };
  return PRESET_IDS.find(matches) ?? null;
};
