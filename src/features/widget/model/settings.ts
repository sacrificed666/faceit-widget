import { parsePlayerId } from "@/features/player/model/ids";
import { levelOf } from "@/features/player/model/levels";
import { isLocale, type Locale } from "@/shared/i18n/locales";
import { graphemes } from "@/shared/lib/graphemes";
import { overlayPath } from "@/shared/lib/urls";

export const LAYOUTS = ["card", "column", "tile", "bar", "badge", "pill", "chips", "line"] as const;
export const THEMES = ["dark", "light"] as const;
export const FILLS = ["gradient", "solid", "tinted", "glass", "none"] as const;
export const PATTERNS = ["none", "dots", "grid", "lines", "stripes", "carbon"] as const;
export const BORDERS = ["none", "subtle", "accent", "side", "top"] as const;
export const SHADOWS = ["none", "soft", "deep", "glow", "hard"] as const;
export const DENSITIES = ["compact", "normal", "roomy"] as const;
export const FONTS = [
  "montserrat",
  "golos",
  "rubik",
  "unbounded",
  "oswald",
  "exo",
  "play",
  "tektur",
  "jura",
  "russo",
  "pixel",
] as const;
export const FIGURES = ["normal", "large", "huge"] as const;
export const ALIGNS = ["left", "center", "right"] as const;
export const SHAPES = ["circle", "rounded", "square"] as const;
export const MARKS = ["ring", "plate", "solid"] as const;
export const METERS = ["bar", "steps"] as const;
export const LABEL_PLACES = ["above", "beside", "hidden"] as const;
export const FORMS = ["bars", "letters", "dots"] as const;
export const ENTRANCES = ["none", "fade", "rise", "slide", "drop"] as const;
export const COUNTS = ["stream", "today"] as const;
export const EFFECTS = ["tint", "pulse", "count", "caps", "lines", "result"] as const;
export const PARTS = [
  "avatar",
  "name",
  "rank",
  "country",
  "progress",
  "goal",
  "session",
  "trend",
  "recent",
  "last",
  "stats",
] as const;
export const STAT_KEYS = ["kd", "adr", "hs", "wr", "kr", "kills", "rating", "mvps", "kad", "streak", "map"] as const;
export const WINDOWS = [10, 20, 30, 50, 100] as const;
export const RECENT_COUNTS = [3, 5, 10] as const;
export const GAPS = [1, 2, 4, 8] as const;
export const ROTATIONS = [0, 5, 10, 20] as const;
export const ACCENTS = ["level", "ff5500", "ef4444", "f5b400", "22c55e", "22c3e6", "8b5cf6", "f5f5f3"] as const;
export const SCALE = { min: 60, max: 200, step: 5 } as const;
export const RADIUS = { min: 0, max: 32, step: 2 } as const;
export const GOAL = { min: 100, max: 5000, step: 1 } as const;
export const MAX_STATS = 6;
export const MAX_LABEL = 24;

// The room the overlay page leaves around the widget for its shadow, in pixels
export const OVERLAY_PADDING = 16;

export type Layout = (typeof LAYOUTS)[number];
export type Theme = (typeof THEMES)[number];
export type Fill = (typeof FILLS)[number];
export type Pattern = (typeof PATTERNS)[number];
export type Density = (typeof DENSITIES)[number];
export type Figure = (typeof FIGURES)[number];
export type Shape = (typeof SHAPES)[number];
export type Mark = (typeof MARKS)[number];
export type Meter = (typeof METERS)[number];
export type Border = (typeof BORDERS)[number];
export type Shadow = (typeof SHADOWS)[number];
export type Font = (typeof FONTS)[number];
export type Align = (typeof ALIGNS)[number];
export type LabelPlace = (typeof LABEL_PLACES)[number];
export type Form = (typeof FORMS)[number];
export type Entrance = (typeof ENTRANCES)[number];
export type Count = (typeof COUNTS)[number];
export type Effect = (typeof EFFECTS)[number];
export type Part = (typeof PARTS)[number];
export type StatKey = (typeof STAT_KEYS)[number];
export type Window = (typeof WINDOWS)[number];
export type RecentCount = (typeof RECENT_COUNTS)[number];
export type Gap = (typeof GAPS)[number];
export type Rotation = (typeof ROTATIONS)[number];

export interface WidgetSettings {
  layout: Layout;
  theme: Theme;
  fill: Fill;
  pattern: Pattern;
  opacity: number;
  border: Border;
  shadow: Shadow;
  radius: number;
  density: Density;
  scale: number;
  font: Font;
  figure: Figure;
  align: Align;
  accent: string;
  surface: string;
  ink: string;
  good: string;
  bad: string;
  shape: Shape;
  mark: Mark;
  meter: Meter;
  labels: LabelPlace;
  form: Form;
  entrance: Entrance;
  rotate: Rotation;
  effects: readonly Effect[];
  label: string;
  goal: number;
  parts: readonly Part[];
  stats: readonly StatKey[];
  window: Window;
  recent: RecentCount;
  count: Count;
  gap: Gap;
}

export const DEFAULT_SETTINGS: WidgetSettings = {
  layout: "card",
  theme: "dark",
  fill: "gradient",
  pattern: "none",
  opacity: 85,
  border: "subtle",
  shadow: "soft",
  radius: 18,
  density: "normal",
  scale: 100,
  font: "montserrat",
  figure: "normal",
  align: "left",
  accent: "level",
  surface: "auto",
  ink: "auto",
  good: "auto",
  bad: "auto",
  shape: "circle",
  mark: "ring",
  meter: "bar",
  labels: "above",
  form: "bars",
  entrance: "rise",
  rotate: 0,
  effects: ["pulse", "count", "caps", "lines", "result"],
  label: "",
  goal: 3000,
  parts: PARTS.filter((part) => part !== "last" && part !== "goal" && part !== "trend"),
  stats: ["kd", "adr", "hs", "wr"],
  window: 20,
  recent: 5,
  count: "stream",
  gap: 2,
};

// The parts each layout has room for
export const LAYOUT_PARTS: Readonly<Record<Layout, readonly Part[]>> = {
  card: PARTS,
  column: PARTS,
  tile: ["avatar", "name", "rank", "country", "progress", "goal", "session", "trend", "recent"],
  bar: PARTS,
  badge: ["avatar", "name", "session"],
  pill: ["avatar", "rank", "country", "session"],
  chips: PARTS,
  line: ["name", "rank", "country", "goal", "session", "trend", "recent", "last", "stats"],
};

// How many stats each layout shows at once while they rotate
export const STATS_PER_PAGE: Readonly<Record<Layout, number>> = {
  card: 4,
  column: 4,
  tile: 2,
  bar: 3,
  badge: 2,
  pill: 2,
  chips: 3,
  line: 3,
};

// A colour as six lowercase hex digits
const HEX = /^[0-9a-f]{6}$/u;

// Characters a title never keeps: control characters and angle brackets
const UNSAFE = /[\p{Cc}\p{Cf}<>]/gu;

// Whether a value is one of a list
const oneOf = <T extends string | number>(list: readonly T[], value: unknown): value is T =>
  (list as readonly unknown[]).includes(value);

// A value of a list, or the fallback
const pick = <T extends string | number>(list: readonly T[], value: unknown, fallback: T): T =>
  oneOf(list, value) ? value : fallback;

// The known entries of a comma list, once each, in the order of the list
const listOf = <T extends string>(list: readonly T[], value: string): T[] =>
  [...new Set(value.split(",").map((entry) => entry.trim().toLowerCase()))].filter((entry): entry is T =>
    oneOf(list, entry),
  );

// The entries of a comma list in the fixed order of their list
const setOf = <T extends string>(list: readonly T[], value: string): T[] => {
  const chosen = listOf(list, value);
  return list.filter((entry) => chosen.includes(entry));
};

// A number of a range in its steps, or the fallback
const stepped = (value: string | null, range: { min: number; max: number; step: number }, fallback: number) => {
  const number = Number.parseFloat(value ?? "");
  if (!Number.isFinite(number)) return fallback;
  return Math.min(Math.max(Math.round(number / range.step) * range.step, range.min), range.max);
};

// A colour of a link: six hex digits, or one of the named choices
const parseColour = (value: string | null, names: readonly string[], fallback: string): string => {
  const colour = value?.trim().replace(/^#/u, "").toLowerCase() ?? "";
  return names.includes(colour) || HEX.test(colour) ? colour : fallback;
};

// The accent of a link: the level colour or a hex colour
export const parseAccent = (value: string | null): string => parseColour(value, ["level"], DEFAULT_SETTINGS.accent);

// A title as it is typed: clean, with single spaces, cut to its length
export const cleanLabel = (value: string): string =>
  graphemes(value.replaceAll(UNSAFE, "").replaceAll(/\s+/gu, " ").trimStart()).slice(0, MAX_LABEL).join("");

// A finished title, without spaces at its ends
export const parseLabel = (value: string | null): string => cleanLabel(value ?? "").trim();

// An ELO goal as typed or linked, kept within its range
export const parseGoal = (value: string | null, fallback: number = DEFAULT_SETTINGS.goal): number =>
  stepped(value, GOAL, fallback);

// A goal worth chasing from an ELO: the next round 500 above it, within range
export const goalAbove = (elo: number): number => Math.min(Math.ceil((elo + 1) / 500) * 500, GOAL.max);

// The settings of a widget link; missing or broken ones fall back to defaults
export const readSettings = (params: URLSearchParams): WidgetSettings => {
  const fx = params.get("fx");
  const show = params.get("show");
  const stats = params.get("stats");
  const fallback = DEFAULT_SETTINGS;
  return {
    layout: pick(LAYOUTS, params.get("layout"), fallback.layout),
    theme: pick(THEMES, params.get("theme"), fallback.theme),
    fill: pick(FILLS, params.get("fill"), fallback.fill),
    pattern: pick(PATTERNS, params.get("pattern"), fallback.pattern),
    opacity: stepped(params.get("opacity"), { min: 0, max: 100, step: 5 }, fallback.opacity),
    border: pick(BORDERS, params.get("border"), fallback.border),
    shadow: pick(SHADOWS, params.get("shadow"), fallback.shadow),
    radius: stepped(params.get("radius"), RADIUS, fallback.radius),
    density: pick(DENSITIES, params.get("density"), fallback.density),
    scale: stepped(params.get("scale"), SCALE, fallback.scale),
    font: pick(FONTS, params.get("font"), fallback.font),
    figure: pick(FIGURES, params.get("figure"), fallback.figure),
    align: pick(ALIGNS, params.get("align"), fallback.align),
    accent: parseAccent(params.get("accent")),
    surface: parseColour(params.get("surface"), ["auto"], fallback.surface),
    ink: parseColour(params.get("ink"), ["auto"], fallback.ink),
    good: parseColour(params.get("good"), ["auto"], fallback.good),
    bad: parseColour(params.get("bad"), ["auto"], fallback.bad),
    shape: pick(SHAPES, params.get("shape"), fallback.shape),
    mark: pick(MARKS, params.get("mark"), fallback.mark),
    meter: pick(METERS, params.get("meter"), fallback.meter),
    labels: pick(LABEL_PLACES, params.get("labels"), fallback.labels),
    form: pick(FORMS, params.get("form"), fallback.form),
    entrance: pick(ENTRANCES, params.get("entrance"), fallback.entrance),
    rotate: pick(ROTATIONS, Number(params.get("rotate")), fallback.rotate),
    effects: fx === null ? fallback.effects : setOf(EFFECTS, fx),
    label: parseLabel(params.get("label")),
    goal: parseGoal(params.get("goal")),
    parts: show === null ? fallback.parts : setOf(PARTS, show),
    stats: stats === null ? fallback.stats : listOf(STAT_KEYS, stats).slice(0, MAX_STATS),
    window: pick(WINDOWS, Number(params.get("window")), fallback.window),
    recent: pick(RECENT_COUNTS, Number(params.get("recent")), fallback.recent),
    count: pick(COUNTS, params.get("count"), fallback.count),
    gap: pick(GAPS, Number(params.get("gap")), fallback.gap),
  };
};

// Every setting spelt out, so a link keeps its look when the defaults change
export const writeSettings = (settings: WidgetSettings): URLSearchParams =>
  new URLSearchParams([
    ["layout", settings.layout],
    ["theme", settings.theme],
    ["fill", settings.fill],
    ["pattern", settings.pattern],
    ["opacity", String(settings.opacity)],
    ["border", settings.border],
    ["shadow", settings.shadow],
    ["radius", String(settings.radius)],
    ["density", settings.density],
    ["scale", String(settings.scale)],
    ["font", settings.font],
    ["figure", settings.figure],
    ["align", settings.align],
    ["accent", settings.accent],
    ["surface", settings.surface],
    ["ink", settings.ink],
    ["good", settings.good],
    ["bad", settings.bad],
    ["shape", settings.shape],
    ["mark", settings.mark],
    ["meter", settings.meter],
    ["labels", settings.labels],
    ["form", settings.form],
    ["entrance", settings.entrance],
    ["rotate", String(settings.rotate)],
    ["fx", settings.effects.join(",")],
    ["show", settings.parts.join(",")],
    ["stats", settings.stats.join(",")],
    ["window", String(settings.window)],
    ["recent", String(settings.recent)],
    ["count", settings.count],
    ["gap", String(settings.gap)],
    ["goal", String(settings.goal)],
    ...(settings.label === "" ? [] : [["label", settings.label]]),
  ]);

// The overlay address of a player in a language with the settings
export const widgetHref = (origin: string, locale: Locale, playerId: string, settings: WidgetSettings): string => {
  const query = new URLSearchParams([["player", playerId], ...writeSettings(settings)]);
  return `${origin}${overlayPath(locale)}?${query.toString().replaceAll("%2C", ",")}`;
};

// What a widget link holds: its language, its player and its look
export interface WidgetLink {
  locale: Locale;
  playerId: string;
  settings: WidgetSettings;
}

// A widget link pasted back into the builder, or null when it is not one
export const readWidgetLink = (href: string): WidgetLink | null => {
  try {
    const url = new URL(href.trim());
    const [, overlay, locale] = url.pathname.split("/");
    const playerId = parsePlayerId(url.searchParams.get("player"));
    if (overlay !== "overlay" || !isLocale(locale) || !playerId) return null;
    return { locale, playerId, settings: readSettings(url.searchParams) };
  } catch {
    return null;
  }
};

// The accent colour of a widget: its own or the colour of the level
export const accentOf = (settings: Pick<WidgetSettings, "accent">, level: number): string =>
  settings.accent === "level" ? levelOf(level).color : `#${settings.accent}`;

// A hex colour as the space-separated channels CSS mixes with an opacity
export const channels = (hex: string): string =>
  [0, 2, 4].map((start) => Number.parseInt(hex.slice(start, start + 2), 16)).join(" ");

// Whether a layout shows a part
export const shows = (settings: WidgetSettings, part: Part): boolean =>
  settings.parts.includes(part) && LAYOUT_PARTS[settings.layout].includes(part);

// Whether an effect is on
export const hasEffect = (settings: WidgetSettings, effect: Effect): boolean => settings.effects.includes(effect);

// The effects with one turned on or off; the rest keep their order
export const toggleEffect = (settings: WidgetSettings, effect: Effect, on: boolean): readonly Effect[] => {
  const rest = settings.effects.filter((entry) => entry !== effect);
  return on ? [...rest, effect] : rest;
};
