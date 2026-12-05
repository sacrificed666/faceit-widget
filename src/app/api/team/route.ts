import { connection } from "next/server";

import { loadSnapshot, serverClient } from "@/features/player/api/loader";
import { invalid } from "@/features/player/api/respond";
import { parsePlayers } from "@/features/team/model/team";

// The numbers of every player of a team; one gone player leaves the rest standing
export const GET = async (request: Request) => {
  await connection();
  const players = parsePlayers(new URL(request.url).searchParams.get("players"));
  if (players.length === 0) return invalid();
  const client = serverClient();
  const outcomes = await Promise.all(players.map(async (id) => ({ id, outcome: await loadSnapshot(client, id) })));
  const setup = outcomes.find(({ outcome }) => !outcome.ok && outcome.problem === "setup");
  if (setup) return Response.json({ error: "setup" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  const members = outcomes.map(({ id, outcome }) =>
    outcome.ok ? { id, snapshot: outcome.value } : { id, problem: outcome.problem },
  );
  return Response.json(
    { members },
    { headers: { "Cache-Control": "public, max-age=0, s-maxage=15, stale-while-revalidate=30" } },
  );
};
