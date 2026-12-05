"use client";

import { useEffect, useState } from "react";

import { parseNickname } from "@/features/player/model/ids";
import type { Profile, Snapshot } from "@/features/player/model/types";
import { readProblem, readSnapshot } from "@/features/widget/model/snapshot";

// How long typing pauses before the builder asks FACEIT
const DEBOUNCE_MS = 450;

export type Lookup =
  | { status: "idle" | "invalid" | "searching" | "missing" | "no-cs2" | "failed" | "setup" }
  | { status: "found"; profile: Profile; snapshot: Snapshot | null };

// A profile in an answer of the server, or null
const readProfile = (body: unknown): Profile | null => {
  if (typeof body !== "object" || body === null) return null;
  const snapshot = readSnapshot({ ...body, ranking: null, matches: [] });
  if (!snapshot) return null;
  const { id, nickname, avatar, country, elo, level, region } = snapshot;
  return { id, nickname, avatar, country, elo, level, region };
};

// The lookup a failed answer stands for
const failed = (body: unknown): Lookup => {
  const problem = readProblem(body);
  if (problem === "missing" || problem === "no-cs2" || problem === "setup") return { status: problem };
  return { status: "failed" };
};

// Finds a nickname once typing pauses, then loads its numbers for the preview
export const usePlayerLookup = (nickname: string): Lookup => {
  const query = parseNickname(nickname);
  const [result, setResult] = useState<{ query: string; lookup: Lookup } | null>(null);

  // Asks the server after a pause; a newer nickname cancels the older question
  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const { signal } = controller;
    // The profile first, so the builder can answer quickly, then the numbers
    const run = async () => {
      try {
        const response = await fetch(`/api/players?nickname=${encodeURIComponent(query)}`, { signal });
        const body: unknown = await response.json();
        const profile = response.ok ? readProfile(body) : null;
        if (!profile) {
          setResult({ query, lookup: response.ok ? { status: "failed" } : failed(body) });
          return;
        }
        setResult({ query, lookup: { status: "found", profile, snapshot: null } });
        // The numbers only add to the preview; a failure keeps the found profile
        const live = await fetch(`/api/players/${profile.id}`, { signal }).catch(() => null);
        const numbers: unknown = live?.ok ? await live.json().catch(() => null) : null;
        const snapshot = numbers === null ? null : readSnapshot(numbers);
        if (snapshot) setResult({ query, lookup: { status: "found", profile, snapshot } });
      } catch {
        if (!signal.aborted) setResult({ query, lookup: { status: "failed" } });
      }
    };
    const timer = window.setTimeout(() => void run(), DEBOUNCE_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  if (nickname.trim() === "") return { status: "idle" };
  if (!query) return { status: "invalid" };
  return result?.query === query ? result.lookup : { status: "searching" };
};
