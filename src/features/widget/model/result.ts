import type { MatchLine } from "@/features/player/model/types";

// A match that just ended, as its card shows it for a few seconds
export interface MatchResult {
  id: string;
  won: boolean;
  change: number | null;
  map: string;
  score: string;
  kad: string;
}

// How long the card of a new match stays on the widget
export const RESULT_MS = 6000;

// The card of a match with the ELO it won or lost, when that is known
export const resultOf = (match: MatchLine, change: number | null): MatchResult => ({
  id: match.id,
  won: match.won,
  change,
  map: match.map,
  score: `${String(match.teamScore)}:${String(match.opponentScore)}`,
  kad: `${String(match.kills)}/${String(match.assists)}/${String(match.deaths)}`,
});
