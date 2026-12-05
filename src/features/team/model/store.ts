"use client";

import { useSyncExternalStore } from "react";

import { DEFAULT_STAGE, isMapScene, MAP_SCENES, type MapScene } from "@/features/builder/model/stage";
import { isLocale, type Locale } from "@/shared/i18n/locales";
import { field } from "@/shared/lib/field";

import { DEFAULT_TEAM, MAX_MEMBERS, readTeam, writeTeam, type TeamSettings } from "./team";

// Where the team builder keeps its choices between visits
export const TEAM_STORAGE_KEY = "faceit-widget/team";

// What the team builder remembers: the nicknames, language, team and scene
export interface TeamBuilderState {
  nicknames: string[];
  language: Locale | null;
  team: Omit<TeamSettings, "players">;
  scene: MapScene;
}

const { players: _players, ...BLANK } = DEFAULT_TEAM;

export const DEFAULT_TEAM_BUILDER: TeamBuilderState = {
  nicknames: [""],
  language: null,
  team: BLANK,
  scene: isMapScene(DEFAULT_STAGE.scene) ? DEFAULT_STAGE.scene : "dust2",
};

const listeners = new Set<() => void>();
let cache: { raw: string | null; state: TeamBuilderState } = { raw: null, state: DEFAULT_TEAM_BUILDER };

// The stored nicknames: texts, short enough, at least one field
const readNicknames = (value: unknown): string[] => {
  if (!Array.isArray(value)) return DEFAULT_TEAM_BUILDER.nicknames;
  const nicknames = value
    .filter((entry): entry is string => typeof entry === "string")
    .map((entry) => entry.slice(0, 32))
    .slice(0, MAX_MEMBERS);
  return nicknames.length > 0 ? nicknames : DEFAULT_TEAM_BUILDER.nicknames;
};

// The stored choices, with anything broken left at its default
export const parseTeamBuilder = (raw: string | null): TeamBuilderState => {
  try {
    const value: unknown = JSON.parse(raw ?? "null");
    const language = field(value, "language");
    const link = field(value, "link");
    const scene = field(value, "scene");
    const { players: _ignored, ...team } =
      typeof link === "string" ? readTeam(new URLSearchParams(link)) : DEFAULT_TEAM;
    return {
      nicknames: readNicknames(field(value, "nicknames")),
      language: isLocale(language) ? language : null,
      team,
      scene: MAP_SCENES.find((entry) => entry === scene) ?? DEFAULT_TEAM_BUILDER.scene,
    };
  } catch {
    return DEFAULT_TEAM_BUILDER;
  }
};

// The stored text, or null when the storage is blocked
const readRaw = (): string | null => {
  try {
    return localStorage.getItem(TEAM_STORAGE_KEY);
  } catch {
    return null;
  }
};

// The current choices, parsed once per stored text
const getSnapshot = (): TeamBuilderState => {
  const raw = readRaw();
  if (raw !== cache.raw) cache = { raw, state: parseTeamBuilder(raw) };
  return cache.state;
};

// The server cannot see the browser storage, so it renders the defaults
const getServerSnapshot = (): TeamBuilderState => DEFAULT_TEAM_BUILDER;

// Hears about changes here and in other tabs
const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

// Saves new choices and tells every subscriber
export const updateTeamBuilder = (change: (state: TeamBuilderState) => TeamBuilderState): void => {
  const next = change(getSnapshot());
  const raw = JSON.stringify({
    nicknames: next.nicknames,
    language: next.language,
    link: writeTeam({ ...next.team, players: [] }).toString(),
    scene: next.scene,
  });
  try {
    localStorage.setItem(TEAM_STORAGE_KEY, raw);
    cache = { raw, state: next };
  } catch {
    cache = { raw: readRaw(), state: next };
  }
  for (const listener of listeners) listener();
};

// The team builder's choices, the same in every component
export const useTeamBuilder = (): TeamBuilderState => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
