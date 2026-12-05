import type { MatchLine, Snapshot } from "@/features/player/model/types";
import { OG_COLORS } from "@/features/seo/og/assets";
import { OgFrame, OgLevel } from "@/features/seo/og/components";
import { mapName } from "@/features/widget/model/maps";
import { averages, formatStat } from "@/features/widget/model/stats";
import type { I18n } from "@/shared/i18n/context";

import { CARD_ROWS, type Day } from "../model/day";

interface DayCardProps {
  snapshot: Snapshot;
  day: Day;
  date: string;
  i18n: I18n;
}

// A capsule of wins or losses in the colour of the result
const Tally = ({ text, good }: { text: string; good: boolean }) => (
  <span
    style={{
      padding: "6px 18px",
      borderRadius: 40,
      color: good ? OG_COLORS.good : OG_COLORS.bad,
      background: good ? "rgba(63,191,63,0.16)" : "rgba(240,106,106,0.16)",
    }}
  >
    {text}
  </span>
);

// One match: the map, the score in the colour of the result and the K/A/D
const Row = ({ match }: { match: MatchLine }) => (
  <div
    style={{
      display: "flex",
      alignItems: "baseline",
      gap: 20,
      padding: "10px 0",
      borderTop: `1px solid ${OG_COLORS.line}`,
      fontSize: 26,
      fontWeight: 800,
    }}
  >
    <span style={{ width: 200 }}>{mapName(match.map) || "-"}</span>
    <span style={{ width: 110, color: match.won ? OG_COLORS.good : OG_COLORS.bad }}>
      {`${String(match.teamScore)}:${String(match.opponentScore)}`}
    </span>
    <span style={{ color: OG_COLORS.muted, fontWeight: 600 }}>
      {`${String(match.kills)}/${String(match.assists)}/${String(match.deaths)}`}
    </span>
  </div>
);

// A stat of the shown matches: a small label over its figure
const Figure = ({ label, value }: { label: string; value: string }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
    <span style={{ fontSize: 18, fontWeight: 600, color: OG_COLORS.muted }}>{label}</span>
    <span style={{ fontSize: 36, fontWeight: 800 }}>{value}</span>
  </div>
);

// The card of a day: the player and ELO, today's record, matches and averages
const DayCard = ({ snapshot, day, date, i18n }: DayCardProps) => {
  const { t, format } = i18n;
  const today = day.matches.length > 0;
  const shown = today ? day.matches : snapshot.matches.slice(0, 10);
  const wins = shown.filter((match) => match.won).length;
  const totals = averages(shown, shown.length);
  return (
    <OgFrame kicker={date} name={`FACEIT ${t("app.name")}`}>
      <div style={{ display: "flex", alignItems: "center", gap: 56, marginTop: "auto", marginBottom: "auto" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 430 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <OgLevel level={snapshot.level} size={96} />
            <span style={{ fontSize: 40, fontWeight: 800, maxWidth: 300 }}>{snapshot.nickname}</span>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
            <span style={{ fontSize: 112, fontWeight: 800, letterSpacing: -3 }}>{format.integer(snapshot.elo)}</span>
            <span style={{ fontSize: 30, fontWeight: 800, color: OG_COLORS.muted }}>{t("widget.elo")}</span>
          </div>
          <div style={{ display: "flex", gap: 36 }}>
            <Figure label={t("widget.stat.kd")} value={formatStat("kd", totals.kd, format)} />
            <Figure label={t("widget.stat.adr")} value={formatStat("adr", totals.adr, format)} />
            <Figure label={t("widget.stat.hs")} value={formatStat("hs", totals.hs, format)} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 18 }}>
          <span style={{ fontSize: 30, fontWeight: 800, color: OG_COLORS.accentText }}>
            {today ? t("card.today") : t("card.recent", { count: shown.length })}
          </span>
          <div style={{ display: "flex", gap: 12, fontSize: 26, fontWeight: 800 }}>
            <Tally text={t("widget.wins", { count: wins })} good />
            <Tally text={t("widget.losses", { count: shown.length - wins })} good={false} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {shown.slice(0, CARD_ROWS).map((match) => (
              <Row key={match.id} match={match} />
            ))}
          </div>
        </div>
      </div>
    </OgFrame>
  );
};

export default DayCard;
