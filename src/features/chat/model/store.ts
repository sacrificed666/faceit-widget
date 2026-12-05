"use client";

import { useSyncExternalStore } from "react";

import { isLocale, type Locale } from "@/shared/i18n/locales";
import { field } from "@/shared/lib/field";

import { BOT_IDS, DEFAULT_NAMES, parseCommand, type Bot, type ChatKind } from "./commands";

// Where the chat page keeps its choices between visits
export const CHAT_STORAGE_KEY = "faceit-widget/chat";

// What the chat page remembers: the bot, the command names and the language
export interface ChatState {
  bot: Bot;
  names: Readonly<Record<ChatKind, string>>;
  language: Locale | null;
}

export const DEFAULT_CHAT: ChatState = { bot: "nightbot", names: DEFAULT_NAMES, language: null };

const listeners = new Set<() => void>();
let cache: { raw: string | null; state: ChatState } = { raw: null, state: DEFAULT_CHAT };

// The stored choices, with anything broken left at its default
export const parseChat = (raw: string | null): ChatState => {
  try {
    const value: unknown = JSON.parse(raw ?? "null");
    const bot = field(value, "bot");
    const language = field(value, "language");
    const names = field(value, "names");
    return {
      bot: BOT_IDS.find((entry) => entry === bot) ?? DEFAULT_CHAT.bot,
      names: {
        elo: parseCommand(field(names, "elo"), "elo"),
        today: parseCommand(field(names, "today"), "today"),
        last: parseCommand(field(names, "last"), "last"),
        stats: parseCommand(field(names, "stats"), "stats"),
        rank: parseCommand(field(names, "rank"), "rank"),
      },
      language: isLocale(language) ? language : null,
    };
  } catch {
    return DEFAULT_CHAT;
  }
};

// The stored text, or null when the storage is blocked
const readRaw = (): string | null => {
  try {
    return localStorage.getItem(CHAT_STORAGE_KEY);
  } catch {
    return null;
  }
};

// The current choices, parsed once per stored text
const getSnapshot = (): ChatState => {
  const raw = readRaw();
  if (raw !== cache.raw) cache = { raw, state: parseChat(raw) };
  return cache.state;
};

// The server cannot see the browser storage, so it renders the defaults
const getServerSnapshot = (): ChatState => DEFAULT_CHAT;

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
export const updateChat = (change: (state: ChatState) => ChatState): void => {
  const next = change(getSnapshot());
  const raw = JSON.stringify(next);
  try {
    localStorage.setItem(CHAT_STORAGE_KEY, raw);
    cache = { raw, state: next };
  } catch {
    cache = { raw: readRaw(), state: next };
  }
  for (const listener of listeners) listener();
};

// The chat page's choices, the same in every component
export const useChat = (): ChatState => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
