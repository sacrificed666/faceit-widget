import type { WidgetSettings } from "@/features/widget/model/settings";

export const KIT_IDS = [
  "classic",
  "glass",
  "neon",
  "paper",
  "clean",
  "arena",
  "tech",
  "ember",
  "frost",
  "royal",
  "mono",
  "retro",
] as const;

export type KitId = (typeof KIT_IDS)[number];

// The part of the look a kit sets; the layout, the parts and the stats stay
export type KitLook = Pick<
  WidgetSettings,
  | "theme"
  | "fill"
  | "pattern"
  | "opacity"
  | "border"
  | "shadow"
  | "radius"
  | "font"
  | "accent"
  | "surface"
  | "ink"
  | "good"
  | "bad"
  | "shape"
  | "mark"
>;

// The colours a kit leaves to the theme
const THEME_COLOURS = { surface: "auto", ink: "auto", good: "auto", bad: "auto" } as const;

// Ready looks with a character of their own
export const KITS: Readonly<Record<KitId, KitLook>> = {
  classic: {
    ...THEME_COLOURS,
    theme: "dark",
    fill: "gradient",
    pattern: "none",
    opacity: 85,
    border: "subtle",
    shadow: "soft",
    radius: 18,
    font: "montserrat",
    accent: "level",
    shape: "circle",
    mark: "ring",
  },
  glass: {
    ...THEME_COLOURS,
    theme: "dark",
    fill: "glass",
    pattern: "none",
    opacity: 80,
    border: "subtle",
    shadow: "soft",
    radius: 22,
    font: "golos",
    accent: "level",
    shape: "circle",
    mark: "ring",
  },
  neon: {
    ...THEME_COLOURS,
    theme: "dark",
    fill: "solid",
    pattern: "grid",
    opacity: 90,
    border: "accent",
    shadow: "glow",
    radius: 6,
    font: "tektur",
    accent: "22c3e6",
    surface: "060b10",
    shape: "square",
    mark: "plate",
  },
  paper: {
    ...THEME_COLOURS,
    theme: "light",
    fill: "solid",
    pattern: "dots",
    opacity: 100,
    border: "subtle",
    shadow: "soft",
    radius: 14,
    font: "rubik",
    accent: "ff5500",
    shape: "rounded",
    mark: "solid",
  },
  clean: {
    ...THEME_COLOURS,
    theme: "dark",
    fill: "none",
    pattern: "none",
    opacity: 85,
    border: "none",
    shadow: "none",
    radius: 18,
    font: "montserrat",
    accent: "level",
    shape: "circle",
    mark: "ring",
  },
  arena: {
    ...THEME_COLOURS,
    theme: "dark",
    fill: "solid",
    pattern: "stripes",
    opacity: 95,
    border: "side",
    shadow: "deep",
    radius: 0,
    font: "russo",
    accent: "ef4444",
    surface: "140b0b",
    shape: "square",
    mark: "plate",
  },
  tech: {
    ...THEME_COLOURS,
    theme: "dark",
    fill: "gradient",
    pattern: "lines",
    opacity: 90,
    border: "subtle",
    shadow: "glow",
    radius: 10,
    font: "exo",
    accent: "8b5cf6",
    surface: "0e0b16",
    shape: "rounded",
    mark: "ring",
  },
  ember: {
    ...THEME_COLOURS,
    theme: "dark",
    fill: "tinted",
    pattern: "none",
    opacity: 90,
    border: "top",
    shadow: "deep",
    radius: 12,
    font: "oswald",
    accent: "ff5500",
    surface: "150d08",
    shape: "rounded",
    mark: "solid",
  },
  frost: {
    ...THEME_COLOURS,
    theme: "light",
    fill: "glass",
    pattern: "none",
    opacity: 80,
    border: "subtle",
    shadow: "soft",
    radius: 24,
    font: "golos",
    accent: "0ea5c6",
    surface: "eef6fb",
    ink: "0b2230",
    shape: "circle",
    mark: "ring",
  },
  royal: {
    ...THEME_COLOURS,
    theme: "dark",
    fill: "tinted",
    pattern: "dots",
    opacity: 90,
    border: "accent",
    shadow: "glow",
    radius: 20,
    font: "unbounded",
    accent: "f5b400",
    surface: "120e1f",
    shape: "circle",
    mark: "solid",
  },
  mono: {
    ...THEME_COLOURS,
    theme: "dark",
    fill: "solid",
    pattern: "none",
    opacity: 100,
    border: "subtle",
    shadow: "hard",
    radius: 4,
    font: "play",
    accent: "f5f5f3",
    surface: "000000",
    ink: "ffffff",
    shape: "square",
    mark: "plate",
  },
  retro: {
    ...THEME_COLOURS,
    theme: "dark",
    fill: "solid",
    pattern: "lines",
    opacity: 95,
    border: "accent",
    shadow: "hard",
    radius: 0,
    font: "pixel",
    accent: "f5b400",
    surface: "1a1033",
    shape: "square",
    mark: "plate",
  },
};

// The settings with a kit's look over them
export const applyKit = (settings: WidgetSettings, id: KitId): WidgetSettings => ({ ...settings, ...KITS[id] });

// The kit the settings look like, if any
export const matchingKit = (settings: WidgetSettings): KitId | null =>
  KIT_IDS.find((id) => Object.entries(KITS[id]).every(([key, value]) => Reflect.get(settings, key) === value)) ?? null;
