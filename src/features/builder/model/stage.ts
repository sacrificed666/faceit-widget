import { field } from "@/shared/lib/field";

export const MAP_SCENES = [
  "dust2",
  "mirage",
  "inferno",
  "nuke",
  "ancient",
  "anubis",
  "train",
  "overpass",
  "vertigo",
  "cache",
  "cbble",
  "office",
  "italy",
] as const;
export const PLAIN_SCENES = ["studio", "daylight", "green", "clear", "own"] as const;
export const SCENES = [...MAP_SCENES, ...PLAIN_SCENES] as const;
export const VIEWS = ["screen", "close"] as const;
export const PLACES = [
  "top-left",
  "top",
  "top-right",
  "left",
  "right",
  "bottom-left",
  "bottom",
  "bottom-right",
] as const;
export const ZOOMS = ["fit", "100", "150"] as const;

export type Scene = (typeof SCENES)[number];
export type MapScene = (typeof MAP_SCENES)[number];
export type View = (typeof VIEWS)[number];
export type Place = (typeof PLACES)[number];
export type Zoom = (typeof ZOOMS)[number];

// How the stage shows the widget: scene, view, place, zoom and the HUD
export interface StageState {
  scene: Scene;
  view: View;
  place: Place;
  zoom: Zoom;
  hud: boolean;
}

export const DEFAULT_STAGE: StageState = { scene: "dust2", view: "screen", place: "left", zoom: "fit", hud: true };

// The size of the stream the screen view stands for, in pixels
export const CANVAS = { width: 1920, height: 1080 } as const;

// How far the widget keeps from the edges of the stream, in pixels
export const CANVAS_MARGIN = 32;

// Whether a scene is painted after a map
export const isMapScene = (scene: Scene): scene is MapScene => (MAP_SCENES as readonly string[]).includes(scene);

// Whether a value is one of a list
const oneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  (list as readonly unknown[]).includes(value);

// A value of a list, or the fallback
const pick = <T extends string>(list: readonly T[], value: unknown, fallback: T): T =>
  oneOf(list, value) ? value : fallback;

// Stored stage choices, broken ones at their defaults; never a screenshot
export const parseStage = (value: unknown): StageState => {
  const scene = pick(SCENES, field(value, "scene"), DEFAULT_STAGE.scene);
  return {
    scene: scene === "own" ? DEFAULT_STAGE.scene : scene,
    view: pick(VIEWS, field(value, "view"), DEFAULT_STAGE.view),
    place: pick(PLACES, field(value, "place"), DEFAULT_STAGE.place),
    zoom: pick(ZOOMS, field(value, "zoom"), DEFAULT_STAGE.zoom),
    hud: typeof field(value, "hud") === "boolean" ? field(value, "hud") === true : DEFAULT_STAGE.hud,
  };
};
