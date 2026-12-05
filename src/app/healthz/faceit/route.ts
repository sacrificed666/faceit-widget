import { connection } from "next/server";

import { checkFaceit, serverClient } from "@/features/player/api/loader";

// Answers whether FACEIT takes the server key, for the monitor
export const GET = async () => {
  await connection();
  const outcome = await checkFaceit(serverClient());
  const body = outcome.ok ? { status: "ok" } : { status: "down", error: outcome.problem };
  return Response.json(body, { status: outcome.ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
};
