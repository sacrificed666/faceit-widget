import { connection } from "next/server";

import { findPlayer, serverClient } from "@/features/player/api/loader";
import { invalid, respond } from "@/features/player/api/respond";
import { parseNickname } from "@/features/player/model/ids";

// Finds a player by nickname for the builder
export const GET = async (request: Request) => {
  await connection();
  const nickname = parseNickname(new URL(request.url).searchParams.get("nickname"));
  if (!nickname) return invalid();
  return respond(await findPlayer(serverClient(), nickname), { fresh: 60, stale: 300 });
};
