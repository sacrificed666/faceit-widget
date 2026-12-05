"use client";

import { useEffect, useRef, useState } from "react";

import type { Snapshot } from "@/features/player/model/types";

import { RESULT_MS, resultOf, type MatchResult } from "../../model/result";
import { continueSession, loadSession, saveSession, startSession, type Session } from "../../model/session";
import type { Count } from "../../model/settings";
import { readProblem, readSnapshot } from "../../model/snapshot";

// How often the widget asks for new numbers
export const REFRESH_MS = 30_000;

// How long the word about a new session stays
const NOTICE_MS = 2500;

// How long the widget glows after a new match
const FLASH_MS = 1600;

const HOUR_MS = 60 * 60 * 1000;

export interface LivePlayer {
  snapshot: Snapshot | null;
  session: Session | null;
  problem: string | null;
  restarted: boolean;
  flash: "win" | "loss" | null;
  result: MatchResult | null;
}

interface State {
  playerId: string | null;
  snapshot: Snapshot | null;
  session: Session | null;
  problem: string | null;
  restarted: boolean;
  flash: "win" | "loss" | null;
  result: MatchResult | null;
}

const EMPTY: State = {
  playerId: null,
  snapshot: null,
  session: null,
  problem: null,
  restarted: false,
  flash: null,
  result: null,
};

// The live numbers of a player every 30 seconds and the session in the browser
export const useLivePlayer = (playerId: string | null, gapHours = 2, count: Count = "stream"): LivePlayer => {
  const [state, setState] = useState<State>(EMPTY);
  const latest = useRef<Snapshot | null>(null);

  // Asks the server, then again after a pause; failures keep the last numbers
  useEffect(() => {
    if (!playerId) return;
    // Another player's last match must not flash as this one's new match
    if (latest.current?.id !== playerId) latest.current = null;
    let cancelled = false;
    let timer = 0;
    let flashTimer = 0;
    let resultTimer = 0;
    const controller = new AbortController();
    // One request and the next one planned
    const poll = async () => {
      try {
        const response = await fetch(`/api/players/${playerId}`, { cache: "no-store", signal: controller.signal });
        const body: unknown = await response.json();
        const snapshot = response.ok ? readSnapshot(body) : null;
        if (snapshot) {
          const previous = latest.current;
          const before = previous?.matches[0]?.id;
          const newest = snapshot.matches[0];
          latest.current = snapshot;
          const session = continueSession(
            loadSession(playerId, count),
            snapshot,
            Date.now(),
            gapHours * HOUR_MS,
            count,
          );
          saveSession(session, count);
          const fresh = before !== undefined && newest && newest.id !== before ? newest : null;
          const flash = fresh ? (fresh.won ? "win" : "loss") : null;
          const result = fresh ? resultOf(fresh, previous ? snapshot.elo - previous.elo : null) : null;
          setState((current) => ({
            ...current,
            playerId,
            snapshot,
            session,
            problem: null,
            flash,
            result: result ?? current.result,
          }));
          if (flash) {
            window.clearTimeout(flashTimer);
            flashTimer = window.setTimeout(() => setState((current) => ({ ...current, flash: null })), FLASH_MS);
          }
          if (result) {
            window.clearTimeout(resultTimer);
            resultTimer = window.setTimeout(() => setState((current) => ({ ...current, result: null })), RESULT_MS);
          }
        } else {
          const problem = response.ok ? "unreachable" : readProblem(body);
          setState((previous) => ({ ...(previous.playerId === playerId ? previous : EMPTY), playerId, problem }));
        }
      } catch {
        if (cancelled) return;
        setState((previous) => ({
          ...(previous.playerId === playerId ? previous : EMPTY),
          playerId,
          problem: "unreachable",
        }));
      }
      if (!cancelled) timer = window.setTimeout(() => void poll(), REFRESH_MS);
    };
    void poll();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.clearTimeout(flashTimer);
      window.clearTimeout(resultTimer);
      controller.abort();
    };
  }, [playerId, gapHours, count]);

  // A double click, through Interact in OBS, begins a new session from now
  useEffect(() => {
    let timer = 0;
    // Starts the session again and shows a short word about it
    const restart = () => {
      const snapshot = latest.current;
      if (!snapshot) return;
      const session = startSession(snapshot, Date.now());
      saveSession(session, count);
      setState((previous) => ({ ...previous, session, restarted: true }));
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setState((previous) => ({ ...previous, restarted: false })), NOTICE_MS);
    };
    document.addEventListener("dblclick", restart);
    return () => {
      document.removeEventListener("dblclick", restart);
      window.clearTimeout(timer);
    };
  }, [count]);

  return state.playerId === playerId ? state : EMPTY;
};
