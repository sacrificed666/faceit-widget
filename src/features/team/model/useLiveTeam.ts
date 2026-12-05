"use client";

import { useEffect, useState } from "react";

import type { Snapshot } from "@/features/player/model/types";
import { readProblem, readSnapshot } from "@/features/widget/model/snapshot";
import { field } from "@/shared/lib/field";

// How often a team widget asks for new numbers
const REFRESH_MS = 30_000;

// The players of a team, when they came and what went wrong
export interface LiveTeam {
  snapshots: Snapshot[] | null;
  at: number;
  problem: string | null;
}

const EMPTY: LiveTeam = { snapshots: null, at: 0, problem: null };

// The players found in an answer of the team route, in their order
const readMembers = (body: unknown): Snapshot[] | null => {
  const members = field(body, "members");
  if (!Array.isArray(members)) return null;
  return members.map((member) => readSnapshot(field(member, "snapshot"))).filter((entry) => entry !== null);
};

// The numbers of a team every 30 seconds; failures keep the last ones
export const useLiveTeam = (players: readonly string[]): LiveTeam => {
  const key = players.join(",");
  const [state, setState] = useState<LiveTeam & { key: string }>({ ...EMPTY, key: "" });

  // Asks the server, then again after a pause, until the team changes
  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    let timer = 0;
    const controller = new AbortController();
    // One request and the next one planned
    const poll = async () => {
      try {
        const response = await fetch(`/api/team?players=${key}`, { cache: "no-store", signal: controller.signal });
        const body: unknown = await response.json();
        const snapshots = response.ok ? readMembers(body) : null;
        setState((previous) => {
          const kept = previous.key === key ? previous : { ...EMPTY, key };
          if (snapshots && snapshots.length > 0) return { key, snapshots, at: Date.now(), problem: null };
          return { ...kept, problem: response.ok ? "missing" : readProblem(body) };
        });
      } catch {
        if (cancelled) return;
        setState((previous) => ({ ...(previous.key === key ? previous : { ...EMPTY, key }), problem: "unreachable" }));
      }
      if (!cancelled) timer = window.setTimeout(() => void poll(), REFRESH_MS);
    };
    void poll();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [key]);

  return state.key === key ? state : EMPTY;
};
