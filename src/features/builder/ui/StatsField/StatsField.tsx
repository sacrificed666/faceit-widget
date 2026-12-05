"use client";

import { useState } from "react";

import {
  LABEL_PLACES,
  MAX_STATS,
  shows,
  STAT_KEYS,
  WINDOWS,
  type LabelPlace,
  type StatKey,
  type Window,
  type WidgetSettings,
} from "@/features/widget/model/settings";
import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";
import Icon from "@/shared/ui/Icon/Icon";
import IconButton from "@/shared/ui/IconButton/IconButton";
import SegmentedControl from "@/shared/ui/SegmentedControl/SegmentedControl";

import styles from "./StatsField.module.scss";

interface StatsFieldProps {
  settings: WidgetSettings;
  onChange: (change: Partial<WidgetSettings>) => void;
  labels?: boolean;
}

// The full name of each stat in the builder
const NAMES: Readonly<Record<StatKey, MessageKey>> = {
  kd: "stat.kd",
  adr: "stat.adr",
  hs: "stat.hs",
  wr: "stat.wr",
  kr: "stat.kr",
  kills: "stat.kills",
  rating: "stat.rating",
  mvps: "stat.mvps",
  kad: "stat.kad",
  streak: "stat.streak",
  map: "stat.map",
};

// The name of each place of the labels
const PLACE_NAMES: Readonly<Record<LabelPlace, MessageKey>> = {
  above: "content.labels.above",
  beside: "content.labels.beside",
  hidden: "content.labels.hidden",
};

// A list with one entry moved by a step, kept inside the list
const moved = <T,>(list: readonly T[], index: number, step: number): T[] => {
  const next = [...list];
  const target = Math.min(Math.max(index + step, 0), list.length - 1);
  const [entry] = next.splice(index, 1);
  if (entry !== undefined) next.splice(target, 0, entry);
  return next;
};

// The chosen stats in order, with tools to move them, and the rest to add
const StatsField = ({ settings, onChange, labels = true }: StatsFieldProps) => {
  const { t } = useI18n();
  const [full, setFull] = useState(false);
  const chosen = settings.stats;
  const rest = STAT_KEYS.filter((key) => !chosen.includes(key));
  const hidden = !shows(settings, "stats");

  // Adds a stat at the end, or says why one more does not fit
  const add = (key: StatKey) => {
    if (chosen.length >= MAX_STATS) {
      setFull(true);
      return;
    }
    onChange({ stats: [...chosen, key] });
  };

  return (
    <div className={styles.fields}>
      {hidden ? <p className={styles.off}>{t("stats.off")}</p> : null}
      <ol className={styles.chosen} aria-label={t("stats.title")}>
        {chosen.map((key, index) => (
          <li key={key} className={styles.row}>
            <span aria-hidden="true" className={styles.place}>
              {index + 1}
            </span>
            <span className={styles.name}>{t(NAMES[key])}</span>
            <IconButton
              icon="arrowUp"
              size="small"
              iconSize={14}
              label={t("stats.up", { stat: t(NAMES[key]) })}
              disabled={index === 0}
              onClick={() => onChange({ stats: moved(chosen, index, -1) })}
            />
            <IconButton
              icon="arrowDown"
              size="small"
              iconSize={14}
              label={t("stats.down", { stat: t(NAMES[key]) })}
              disabled={index === chosen.length - 1}
              onClick={() => onChange({ stats: moved(chosen, index, 1) })}
            />
            <IconButton
              icon="close"
              size="small"
              iconSize={14}
              label={t("stats.remove", { stat: t(NAMES[key]) })}
              onClick={() => {
                setFull(false);
                onChange({ stats: chosen.filter((entry) => entry !== key) });
              }}
            />
          </li>
        ))}
      </ol>
      {rest.length > 0 ? (
        <div className={styles.add}>
          <p className={styles.legend}>{t("stats.add")}</p>
          <ul className={styles.chips}>
            {rest.map((key) => (
              <li key={key}>
                <button type="button" onClick={() => add(key)} className={styles.chip}>
                  <Icon name="plus" size={14} />
                  {t(NAMES[key])}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <output aria-live="polite" className={styles.full}>
        {full ? t("stats.full") : ""}
      </output>
      {labels ? (
        <SegmentedControl<LabelPlace>
          label={t("content.labels")}
          inline
          size="sm"
          value={settings.labels}
          options={LABEL_PLACES.map((place) => ({ value: place, label: t(PLACE_NAMES[place]) }))}
          onChange={(place) => onChange({ labels: place })}
        />
      ) : null}
      <div className={styles.group}>
        <SegmentedControl<Window>
          label={t("stats.window")}
          fill
          value={settings.window}
          options={WINDOWS.map((window) => ({
            value: window,
            label: String(window),
            title: t("count.matches", { count: window }),
          }))}
          onChange={(window) => onChange({ window })}
        />
        <p className={styles.hint}>{t("stats.window.hint")}</p>
      </div>
    </div>
  );
};

export default StatsField;
