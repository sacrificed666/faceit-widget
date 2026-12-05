"use client";

import { useSyncExternalStore } from "react";

import { DEFAULT_SETTINGS, readSettings, writeSettings, type WidgetSettings } from "@/features/widget/model/settings";
import { isLocale, type Locale } from "@/shared/i18n/locales";
import { field } from "@/shared/lib/field";

import { DEFAULT_STAGE, parseStage, type StageState } from "./stage";

// Where the builder keeps its choices between visits
export const BUILDER_STORAGE_KEY = "faceit-widget/builder";

// What the builder remembers: nickname, language, look and stage
export interface BuilderState {
  nickname: string;
  language: Locale | null;
  settings: WidgetSettings;
  stage: StageState;
}

export const DEFAULT_BUILDER: BuilderState = {
  nickname: "",
  language: null,
  settings: DEFAULT_SETTINGS,
  stage: DEFAULT_STAGE,
};

const listeners = new Set<() => void>();
let cache: { raw: string | null; state: BuilderState } = { raw: null, state: DEFAULT_BUILDER };

// The stored choices, with anything broken left at its default
export const parseBuilder = (raw: string | null): BuilderState => {
  try {
    const value: unknown = JSON.parse(raw ?? "null");
    const nickname = field(value, "nickname");
    const language = field(value, "language");
    const look = field(value, "look");
    return {
      nickname: typeof nickname === "string" ? nickname.slice(0, 32) : "",
      language: isLocale(language) ? language : null,
      settings: typeof look === "string" ? readSettings(new URLSearchParams(look)) : DEFAULT_SETTINGS,
      stage: parseStage(field(value, "stage")),
    };
  } catch {
    return DEFAULT_BUILDER;
  }
};

// The stored text, or null when the storage is blocked
const readRaw = (): string | null => {
  try {
    return localStorage.getItem(BUILDER_STORAGE_KEY);
  } catch {
    return null;
  }
};

// The current choices, parsed once per stored text
const getSnapshot = (): BuilderState => {
  const raw = readRaw();
  if (raw !== cache.raw) cache = { raw, state: parseBuilder(raw) };
  return cache.state;
};

// The server cannot see the browser storage, so it renders the defaults
const getServerSnapshot = (): BuilderState => DEFAULT_BUILDER;

// Hears about changes here and in other tabs
const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

// The scene to keep for the next visit: a screenshot gives way to the last map
const lastingScene = (stage: StageState): StageState["scene"] => {
  if (stage.scene !== "own") return stage.scene;
  try {
    return parseStage(field(JSON.parse(readRaw() ?? "null"), "stage")).scene;
  } catch {
    return DEFAULT_STAGE.scene;
  }
};

// Saves new choices and tells every subscriber
export const updateBuilder = (change: (state: BuilderState) => BuilderState): void => {
  const next = change(getSnapshot());
  const raw = JSON.stringify({
    nickname: next.nickname,
    language: next.language,
    look: writeSettings(next.settings).toString(),
    stage: { ...next.stage, scene: lastingScene(next.stage) },
  });
  try {
    localStorage.setItem(BUILDER_STORAGE_KEY, raw);
    cache = { raw, state: next };
  } catch {
    cache = { raw: readRaw(), state: next };
  }
  for (const listener of listeners) listener();
};

// The builder's choices, the same in every component
export const useBuilder = (): BuilderState => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
