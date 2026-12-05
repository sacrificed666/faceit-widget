import { connection } from "next/server";

import { loadSnapshot, serverClient } from "@/features/player/api/loader";
import { invalid, respond } from "@/features/player/api/respond";
import { parsePlayerId } from "@/features/player/model/ids";

// The live numbers of one player for the widget and the preview
export const GET = async (_request: Request, { params }: RouteContext<"/api/players/[id]">) => {
  await connection();
  const id = parsePlayerId((await params).id);
  if (!id) return invalid();
  return respond(await loadSnapshot(serverClient(), id), { fresh: 15, stale: 30 });
};
