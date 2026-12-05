import { ImageResponse } from "next/og";
import { connection } from "next/server";

import { loadSnapshot, serverClient } from "@/features/player/api/loader";
import { parsePlayerId } from "@/features/player/model/ids";
import { dayOf, dayStartIn, parseTimeZone } from "@/features/report/model/day";
import DayCard from "@/features/report/ui/DayCard";
import { OG_FONTS, OG_SIZE } from "@/features/seo/og/assets";
import { DEFAULT_LOCALE, isLocale } from "@/shared/i18n/locales";
import { getI18n } from "@/shared/i18n/server";

// A plain answer when there is no card to draw
const nothing = (status: number): Response => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

// The card of today's matches of a player, a PNG to share after a stream
export const GET = async (request: Request) => {
  await connection();
  const params = new URL(request.url).searchParams;
  const language = params.get("lang");
  const id = parsePlayerId(params.get("player"));
  if (!id) return nothing(400);
  const outcome = await loadSnapshot(serverClient(), id);
  if (!outcome.ok) return nothing(outcome.problem === "missing" || outcome.problem === "no-cs2" ? 404 : 503);
  const i18n = await getI18n(isLocale(language) ? language : DEFAULT_LOCALE);
  const zone = parseTimeZone(params.get("tz"));
  const now = Date.now();
  const day = dayOf(outcome.value.matches, dayStartIn(zone, now));
  return new ImageResponse(
    <DayCard snapshot={outcome.value} day={day} date={i18n.format.date(now, zone)} i18n={i18n} />,
    { ...OG_SIZE, fonts: OG_FONTS, headers: { "Cache-Control": "public, max-age=0, s-maxage=60" } },
  );
};
