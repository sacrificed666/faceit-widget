"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { parsePlayerId } from "@/features/player/model/ids";
import type { Locale } from "@/shared/i18n/locales";
import type { MessageKey } from "@/shared/i18n/translate";
import { cx } from "@/shared/lib/cx";

import { sessionRecord } from "../../model/session";
import { readSettings } from "../../model/settings";
import { widgetText, type WidgetMessages } from "../../model/text";
import { buildView } from "../../model/view";
import OverlayNotice from "../OverlayNotice/OverlayNotice";
import Widget from "../Widget/Widget";
import { useLivePlayer } from "./useLivePlayer";

import styles from "./Overlay.module.scss";

// How long after the first numbers later changes start to count up
const SETTLE_MS = 1300;

interface OverlayProps {
  locale: Locale;
  messages: WidgetMessages;
}

// What the widget says instead of the numbers for a problem of the server
const problemMessage = (problem: string): MessageKey => {
  if (problem === "missing") return "widget.gone";
  if (problem === "no-cs2") return "widget.noCs2";
  if (problem === "setup") return "widget.setup";
  return "widget.offline";
};

// The live widget that OBS shows, set up by its link
const Overlay = ({ locale, messages }: OverlayProps) => {
  const params = useSearchParams();
  const text = widgetText(locale, messages);
  const settings = readSettings(params);
  const playerId = parsePlayerId(params.get("player"));
  const live = useLivePlayer(playerId, settings.gap, settings.count);
  const ready = live.snapshot !== null;

  // The widget, or a word about why it is not there yet
  const content = () => {
    if (!playerId) return <OverlayNotice message={text.t("widget.missing")} theme={settings.theme} />;
    if (live.snapshot && live.problem !== "missing" && live.problem !== "no-cs2") {
      const record = live.session ? sessionRecord(live.session, live.snapshot) : null;
      return (
        <Widget
          view={buildView(live.snapshot, settings, record)}
          settings={settings}
          text={text}
          flash={live.flash}
          result={live.result}
          notice={live.restarted ? text.t("widget.restarted") : null}
        />
      );
    }
    if (live.problem) return <OverlayNotice message={text.t(problemMessage(live.problem))} theme={settings.theme} />;
    return <OverlayNotice message={text.t("widget.loading")} theme={settings.theme} busy />;
  };

  // Once the first numbers have arrived, later ones count up from the old value
  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => {
      document.documentElement.dataset.entered = "";
    }, SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [ready]);

  return (
    <main className={cx(styles.stage, styles[settings.align])}>
      <h1 className="visually-hidden">{text.t("widget.title")}</h1>
      {content()}
    </main>
  );
};

export default Overlay;
