import { createServer, type ServerResponse } from "node:http";

const PORT = Number(process.env.E2E_API_PORT ?? 4020);
const API_KEY = process.env.E2E_API_KEY ?? "e2e-key";
const HOUR = 3_600_000;
const NOW = Math.floor(Date.now() / HOUR) * HOUR;

interface MockPlayer {
  id: string;
  nickname: string;
  country: string;
  elo: number;
  level: number;
  region: string;
  rank: number;
  skill: number;
  cs2: boolean;
}

const PLAYERS: MockPlayer[] = [
  {
    id: "0b7d1c2e-5a4f-4e3b-9c8d-000000000001",
    nickname: "anna",
    country: "UA",
    elo: 2450,
    level: 10,
    region: "EU",
    rank: 812,
    skill: 1.3,
    cs2: true,
  },
  {
    id: "0b7d1c2e-5a4f-4e3b-9c8d-000000000002",
    nickname: "Bohdan",
    country: "PL",
    elo: 1684,
    level: 8,
    region: "EU",
    rank: 15_204,
    skill: 1.05,
    cs2: true,
  },
  {
    id: "0b7d1c2e-5a4f-4e3b-9c8d-000000000003",
    nickname: "oldtimer",
    country: "DE",
    elo: 0,
    level: 0,
    region: "EU",
    rank: 0,
    skill: 1,
    cs2: false,
  },
];

// A seeded random generator, so every run gets the same matches
const random = (seed: number): (() => number) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
};

// FACEIT statistics of the latest matches of a player, newest first
const matches = (player: MockPlayer) => {
  const next = random(player.nickname.length * 97);
  return Array.from({ length: 100 }, (_, index) => {
    const won = next() < 0.55;
    const losing = 3 + Math.floor(next() * 9);
    const rounds = 13 + losing;
    const form = player.skill * (won ? 1.1 : 0.85) * (0.75 + next() * 0.5);
    const kills = Math.max(3, Math.round(rounds * 0.72 * form));
    const deaths = Math.max(4, Math.round(rounds * (0.62 + next() * 0.2) * (won ? 0.85 : 1.1)));
    return {
      stats: {
        "Match Id": `1-e2e-${player.nickname}-${String(index).padStart(3, "0")}`,
        "Match Finished At": NOW - (index * 7 + 3) * HOUR,
        "Game Mode": index === 4 ? "2v2" : "5v5",
        Map: ["de_mirage", "de_inferno", "de_nuke", "de_ancient", "de_anubis", "de_dust2"][index % 6],
        Result: won ? "1" : "0",
        Score: `13 / ${String(losing)}`,
        "Final Score": String(won ? 13 : losing),
        Rounds: String(rounds),
        Kills: String(kills),
        Deaths: String(deaths),
        Assists: String(Math.round(next() * 8)),
        ADR: (55 + 40 * form + next() * 10).toFixed(1),
        "Headshots %": String(Math.round(35 + next() * 30)),
        MVPs: String(Math.round(next() * (won ? 6 : 3))),
        "Double Kills": String(Math.round(kills / 6)),
        "Triple Kills": String(next() < 0.35 ? 1 : 0),
        "Quadro Kills": String(next() < 0.08 ? 1 : 0),
        "Penta Kills": "0",
      },
    };
  });
};

// The profile of a player as FACEIT sends it
const profile = (player: MockPlayer) => ({
  player_id: player.id,
  nickname: player.nickname,
  avatar: "",
  country: player.country,
  games: player.cs2 ? { cs2: { region: player.region, skill_level: player.level, faceit_elo: player.elo } } : {},
});

// Sends a JSON response that is never cached
const send = (response: ServerResponse, status: number, body: unknown): void => {
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(JSON.stringify(body));
};

const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", `http://127.0.0.1:${String(PORT)}`);
  if (url.pathname === "/health") return send(response, 200, { ok: true });
  if (request.headers.authorization !== `Bearer ${API_KEY}`) return send(response, 401, { errors: ["unauthorized"] });

  const parts = url.pathname
    .replace(/^\/data\/v4\//u, "")
    .split("/")
    .map(decodeURIComponent);
  if (parts[0] === "games" && parts[1] === "cs2") return send(response, 200, { game_id: "cs2" });
  if (parts[0] === "players" && parts.length === 1) {
    const player = PLAYERS.find((entry) => entry.nickname === url.searchParams.get("nickname"));
    return player ? send(response, 200, profile(player)) : send(response, 404, { errors: ["not found"] });
  }

  const player = PLAYERS.find((entry) => entry.id === parts[1] || entry.id === parts[6]);
  if (!player) return send(response, 404, { errors: ["not found"] });
  if (parts[0] === "players" && parts.length === 2) return send(response, 200, profile(player));
  if (parts[0] === "players" && parts[2] === "games" && parts[4] === "stats") {
    return send(response, 200, { items: matches(player).slice(0, Number(url.searchParams.get("limit") ?? 100)) });
  }
  if (parts[0] === "rankings") {
    const inCountry = url.searchParams.get("country") === player.country.toLowerCase();
    return send(response, 200, { position: inCountry ? Math.ceil(player.rank / 40) : player.rank });
  }
  return send(response, 404, { errors: ["not found"] });
});

server.listen(PORT, "127.0.0.1", () => {
  process.stdout.write(`FACEIT mock API on http://127.0.0.1:${String(PORT)}/data/v4/\n`);
});
