"use client";

import { useSearchParams } from "next/navigation";

import { widgetText, type WidgetMessages } from "@/features/widget/model/text";
import OverlayNotice from "@/features/widget/ui/OverlayNotice/OverlayNotice";
import type { Locale } from "@/shared/i18n/locales";
import { cx } from "@/shared/lib/cx";

import { readTeam, teamView } from "../../model/team";
import { useLiveTeam } from "../../model/useLiveTeam";
import TeamWidget from "../TeamWidget/TeamWidget";

import styles from "./TeamOverlay.module.scss";

interface TeamOverlayProps {
  locale: Locale;
  messages: WidgetMessages;
}

// The live team widget that OBS shows, set up by its link
const TeamOverlay = ({ locale, messages }: TeamOverlayProps) => {
  const params = useSearchParams();
  const text = widgetText(locale, messages);
  const team = readTeam(params);
  const live = useLiveTeam(team.players);

  // The team, or a word about why it is not there yet
  const content = () => {
    if (team.players.length === 0) {
      return <OverlayNotice message={text.t("widget.team.missing")} theme={team.look.theme} />;
    }
    if (live.snapshots) {
      return <TeamWidget view={teamView(live.snapshots, team, live.at)} team={team} text={text} />;
    }
    if (live.problem === "setup") return <OverlayNotice message={text.t("widget.setup")} theme={team.look.theme} />;
    if (live.problem) return <OverlayNotice message={text.t("widget.offline")} theme={team.look.theme} />;
    return <OverlayNotice message={text.t("widget.loading")} theme={team.look.theme} busy />;
  };

  return (
    <main className={cx(styles.stage, styles[team.look.align])}>
      <h1 className="visually-hidden">{text.t("widget.team.title")}</h1>
      {content()}
    </main>
  );
};

export default TeamOverlay;
