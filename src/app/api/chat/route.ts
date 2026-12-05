import { connection } from "next/server";

import { loadSnapshot, serverClient } from "@/features/player/api/loader";
import { parsePlayerId } from "@/features/player/model/ids";
import { chatReply, dayOf, dayStartIn, parseChatKind, parseTimeZone } from "@/features/report/model/day";
import { DEFAULT_LOCALE, isLocale } from "@/shared/i18n/locales";
import { getI18n } from "@/shared/i18n/server";

// A line for a chat bot; bots print any answer, so problems are words too
const reply = (text: string, seconds = 0): Response =>
  new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": seconds > 0 ? `public, max-age=0, s-maxage=${String(seconds)}` : "no-store",
    },
  });

// The answer to a chat command for Nightbot, StreamElements and the like
export const GET = async (request: Request) => {
  await connection();
  const params = new URL(request.url).searchParams;
  const language = params.get("lang");
  const i18n = await getI18n(isLocale(language) ? language : DEFAULT_LOCALE);
  const id = parsePlayerId(params.get("player"));
  if (!id) return reply(i18n.t("chat.missing"));
  const outcome = await loadSnapshot(serverClient(), id);
  if (!outcome.ok) {
    if (outcome.problem === "no-cs2") return reply(i18n.t("chat.noCs2"));
    return reply(i18n.t(outcome.problem === "missing" ? "chat.missing" : "chat.offline"));
  }
  const day = dayOf(outcome.value.matches, dayStartIn(parseTimeZone(params.get("tz")), Date.now()));
  return reply(chatReply(outcome.value, day, i18n, parseChatKind(params.get("kind"))), 30);
};
