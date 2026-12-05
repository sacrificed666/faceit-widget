// A FACEIT player as the builder finds them by nickname
export interface Profile {
  id: string;
  nickname: string;
  avatar: string | null;
  country: string | null;
  elo: number;
  level: number;
  region: string | null;
}

// One 5v5 match with the numbers the widget can show
export interface MatchLine {
  id: string;
  finishedAt: number;
  map: string;
  won: boolean;
  teamScore: number;
  opponentScore: number;
  rounds: number;
  kills: number;
  deaths: number;
  assists: number;
  adr: number;
  hsPercent: number;
  mvps: number;
  rating: number;
}

// Everything the widget shows of a player, as the server sends it
export interface Snapshot extends Profile {
  ranking: number | null;
  countryRanking: number | null;
  matches: MatchLine[];
}
