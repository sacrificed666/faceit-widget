import "server-only";
import { createFaceitClient, FaceitError, type FaceitClient } from "@/shared/api/faceit";
import { log } from "@/shared/lib/log";

import type { Profile, Snapshot } from "../model/types";
import { lacksCs2, parseMatches, parseProfile, parseRanking } from "./parse";

// Why FACEIT gave no player: no key, an unknown player, no CS2 or a failure
export type Problem = "setup" | "missing" | "no-cs2" | "unauthorized" | "busy" | "unreachable";

export type Outcome<T> = { ok: true; value: T } | { ok: false; problem: Problem };

// The FACEIT client with the server key, or null before it is set
export const serverClient = (env: Partial<Record<string, string>> = process.env): FaceitClient | null => {
  const key = env.FACEIT_API_KEY?.trim();
  return key ? createFaceitClient(key) : null;
};

// A failed request as a problem, logged without the key
const failure = (error: unknown, action: string): Outcome<never> => {
  if (!(error instanceof FaceitError)) throw error;
  log.warn(`FACEIT failed while ${action}`, { kind: error.kind, status: error.status });
  if (error.kind === "unauthorized") return { ok: false, problem: "unauthorized" };
  return { ok: false, problem: error.kind === "rate-limited" ? "busy" : "unreachable" };
};

// A player found by nickname, as FACEIT spells it
export const findPlayer = async (client: FaceitClient | null, nickname: string): Promise<Outcome<Profile>> => {
  if (!client) return { ok: false, problem: "setup" };
  try {
    const raw = await client.find(nickname);
    const profile = parseProfile(raw);
    if (profile) return { ok: true, value: profile };
    return { ok: false, problem: lacksCs2(raw) ? "no-cs2" : "missing" };
  } catch (error) {
    return failure(error, "finding a player");
  }
};

// The profile, region ranking and latest 5v5 matches of a player
export const loadSnapshot = async (client: FaceitClient | null, playerId: string): Promise<Outcome<Snapshot>> => {
  if (!client) return { ok: false, problem: "setup" };
  try {
    const [raw, matches] = await Promise.all([client.player(playerId), client.matches(playerId)]);
    const profile = parseProfile(raw);
    if (!profile) return { ok: false, problem: lacksCs2(raw) ? "no-cs2" : "missing" };
    // Rankings are a nice extra: their failure leaves the rest of the widget standing
    const { region, country } = profile;
    const [ranking, countryRanking] = region
      ? await Promise.all([
          client.ranking(region, profile.id).then(parseRanking, () => null),
          country ? client.ranking(region, profile.id, country).then(parseRanking, () => null) : null,
        ])
      : [null, null];
    return { ok: true, value: { ...profile, ranking, countryRanking, matches: parseMatches(matches) } };
  } catch (error) {
    return failure(error, "loading a player");
  }
};

// Whether FACEIT takes the key: one cheap request about the game
export const checkFaceit = async (client: FaceitClient | null): Promise<Outcome<true>> => {
  if (!client) return { ok: false, problem: "setup" };
  try {
    await client.game();
    return { ok: true, value: true };
  } catch (error) {
    return failure(error, "checking the key");
  }
};

// The HTTP status that tells a browser about a problem
export const problemStatus = (problem: Problem): number => {
  if (problem === "missing" || problem === "no-cs2") return 404;
  if (problem === "busy" || problem === "setup") return 503;
  return 502;
};
