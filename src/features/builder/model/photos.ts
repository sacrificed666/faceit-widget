import type { CSSProperties } from "react";

import type { MapScene } from "./stage";

// Where the Counter-Strike wiki keeps its pictures
const WIKI = "https://static.wikia.nocookie.net/cswikia/images";

interface Photo {
  key: string;
  path: string;
  revision: string;
  tint: string;
}

// Each map's picture on the wiki, its FACEIT key and its average colour
export const MAP_PHOTOS: Readonly<Record<MapScene, Photo>> = {
  dust2: { key: "de_dust2", path: "1/16/Cs2_dust2.png", revision: "20230913150804", tint: "#a19d96" },
  mirage: { key: "de_mirage", path: "f/f5/De_mirage_cs2.png", revision: "20230807124319", tint: "#a7977f" },
  inferno: { key: "de_inferno", path: "1/17/Cs2_inferno_remake.png", revision: "20260304235624", tint: "#7e6652" },
  nuke: { key: "de_nuke", path: "d/d6/De_nuke_cs2.png", revision: "20240426010253", tint: "#9bbcd4" },
  ancient: { key: "de_ancient", path: "5/5c/De_ancient_cs2.png", revision: "20250815011913", tint: "#48504a" },
  anubis: { key: "de_anubis", path: "a/a0/CS2_Anubis_B_site.png", revision: "20260122021359", tint: "#826f5e" },
  train: { key: "de_train", path: "2/2c/De_train_cs2_new.png", revision: "20250730205931", tint: "#555960" },
  overpass: {
    key: "de_overpass",
    path: "5/55/Overpass_loading_screen.png",
    revision: "20250730205333",
    tint: "#534b42",
  },
  vertigo: { key: "de_vertigo", path: "8/88/De_vertigo_cs2.jpg", revision: "20231009185617", tint: "#8c95a9" },
  cache: { key: "de_cache", path: "5/5b/De_cache_cs2.png", revision: "20260429100503", tint: "#a9aeb0" },
  cbble: { key: "de_cbble", path: "4/4d/De_cbble_cs2.png", revision: "20261118120005", tint: "#785f71" },
  office: { key: "cs_office", path: "f/f0/Cs2_office.png", revision: "20240426005111", tint: "#5c7b91" },
  italy: { key: "cs_italy", path: "a/aa/Cs2_italy.png", revision: "20240228212729", tint: "#826d69" },
};

// Each map's radar overview on the wiki, for the round radar of the HUD
export const MAP_RADARS: Readonly<Record<MapScene, { path: string; revision: string }>> = {
  dust2: { path: "4/40/De_dust2_radar.png", revision: "20201206162746" },
  mirage: { path: "9/95/Cs2_mirage_radar.png", revision: "20231020111431" },
  inferno: { path: "1/11/CS2_inferno_radar.png", revision: "20230901123108" },
  nuke: { path: "8/8f/Cs2_nuke_radar.png", revision: "20260122132849" },
  ancient: { path: "9/9a/Ancient_Radar.png", revision: "20221216234111" },
  anubis: { path: "c/c4/De_anubis_radar_cs2.png", revision: "20260123204650" },
  train: { path: "8/8c/CS2_Train_radar.png", revision: "20260122133743" },
  overpass: { path: "8/89/Cs2_overpass_radar.png", revision: "20260122133048" },
  vertigo: { path: "3/35/De_vertigo_radar.png", revision: "20240524233147" },
  cache: { path: "f/fa/De_cache_radar_cs2.png", revision: "20260429100512" },
  cbble: { path: "a/aa/De_cbble_radar_cs2.png", revision: "20261118115854" },
  office: { path: "f/f4/Cs2_office_radar.png", revision: "20231020111127" },
  italy: { path: "d/d3/Cs2_italy_radar.png", revision: "20230818123245" },
};

// A wiki picture scaled down by the wiki itself to a width in pixels
const scaled = ({ path, revision }: { path: string; revision: string }, width: number) =>
  `${WIKI}/${path}/revision/latest/scale-to-width-down/${String(width)}?cb=${revision}`;

// The widths of a radar: a frame on most screens, and a wide one on sharp screens
export const RADAR_WIDTHS = { normal: 160, sharp: 320 } as const;

// The address of a map's radar, scaled to a width in pixels
export const radarUrl = (map: MapScene, width: number = RADAR_WIDTHS.sharp): string => scaled(MAP_RADARS[map], width);

// The address of a map's picture, scaled down by the wiki to a width in pixels
export const photoUrl = (map: MapScene, width: number): string => scaled(MAP_PHOTOS[map], width);

// The widths of a map picture: stage, sharp screens, tiles and list marks
export const PHOTO_WIDTHS = { stage: 640, sharp: 1280, tile: 320, thumb: 120 } as const;

// The colour and pictures of a map as CSS variables
export const photoStyle = (map: MapScene, size: "stage" | "tile" | "thumb"): CSSProperties => ({
  "--tint": MAP_PHOTOS[map].tint,
  "--photo": `url("${photoUrl(map, PHOTO_WIDTHS[size])}")`,
  "--sharp": `url("${photoUrl(map, size === "stage" ? PHOTO_WIDTHS.sharp : PHOTO_WIDTHS[size])}")`,
});
