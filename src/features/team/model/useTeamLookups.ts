"use client";

import { usePlayerLookup, type Lookup } from "@/features/builder/model/usePlayerLookup";

// The lookups of the five places of a team; an empty place asks nothing
export const useTeamLookups = (nicknames: readonly string[]): Lookup[] => [
  usePlayerLookup(nicknames[0] ?? ""),
  usePlayerLookup(nicknames[1] ?? ""),
  usePlayerLookup(nicknames[2] ?? ""),
  usePlayerLookup(nicknames[3] ?? ""),
  usePlayerLookup(nicknames[4] ?? ""),
];
