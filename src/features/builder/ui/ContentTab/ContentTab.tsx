"use client";

import { useId, useState } from "react";

import {
  cleanLabel,
  FORMS,
  GOAL,
  goalAbove,
  MAX_LABEL,
  parseGoal,
  parseLabel,
  RECENT_COUNTS,
  shows,
  type Form,
  type Part,
  type RecentCount,
  type WidgetSettings,
} from "@/features/widget/model/settings";
import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";
import { cx } from "@/shared/lib/cx";
import { graphemes } from "@/shared/lib/graphemes";
import SegmentedControl from "@/shared/ui/SegmentedControl/SegmentedControl";

import LayoutField from "../LayoutField/LayoutField";
import PartsField from "../PartsField/PartsField";
import StatsField from "../StatsField/StatsField";

import styles from "./ContentTab.module.scss";

// The name of each look of the results
const FORM_NAMES: Readonly<Record<Form, MessageKey>> = {
  bars: "content.form.bars",
  letters: "content.form.letters",
  dots: "content.form.dots",
};

interface ContentTabProps {
  settings: WidgetSettings;
  elo?: number;
  onChange: (change: Partial<WidgetSettings>) => void;
}

// What the widget shows: layout, title, parts, results and stats
const ContentTab = ({ settings, elo, onChange }: ContentTabProps) => {
  const { t } = useI18n();
  const titleId = useId();
  const titleHintId = useId();
  const goalId = useId();
  const [goalDraft, setGoalDraft] = useState<string | null>(null);
  const results = shows(settings, "recent");

  // Keeps what is typed and takes it as the goal once it is a number in range
  const typeGoal = (typed: string) => {
    setGoalDraft(typed);
    const number = Number(typed);
    if (typed.trim() !== "" && number >= GOAL.min && number <= GOAL.max) onChange({ goal: parseGoal(typed) });
  };

  // Takes the parts; a goal switched on at or below the ELO moves past it
  const changeParts = (parts: Part[]) => {
    const fresh = parts.includes("goal") && !settings.parts.includes("goal");
    onChange(fresh && elo !== undefined && settings.goal <= elo ? { parts, goal: goalAbove(elo) } : { parts });
  };

  // Settles the field on the goal in range once it loses the focus
  const settleGoal = () => {
    if (goalDraft !== null) onChange({ goal: parseGoal(goalDraft, settings.goal) });
    setGoalDraft(null);
  };
  return (
    <>
      <section className={styles.group}>
        <LayoutField value={settings.layout} onChange={(layout) => onChange({ layout })} />
      </section>
      <section className={styles.group} aria-labelledby={titleId}>
        <div className={styles.line}>
          <label id={titleId} htmlFor={`${titleId}-field`} className={styles.heading}>
            {t("type.label")}
          </label>
          <span aria-hidden="true" className={styles.count}>
            {`${String(graphemes(settings.label).length)}/${String(MAX_LABEL)}`}
          </span>
        </div>
        <input
          id={`${titleId}-field`}
          value={settings.label}
          maxLength={MAX_LABEL * 2}
          autoComplete="off"
          spellCheck={false}
          placeholder={t("type.label.placeholder")}
          aria-describedby={titleHintId}
          onChange={(event) => onChange({ label: cleanLabel(event.currentTarget.value) })}
          onBlur={(event) => onChange({ label: parseLabel(event.currentTarget.value) })}
          className={styles.input}
        />
        <p id={titleHintId} className={styles.hint}>
          {t("type.label.hint")}
        </p>
      </section>

      <section className={styles.group}>
        <h3 className={styles.heading}>{t("parts.title")}</h3>
        <PartsField settings={settings} onChange={changeParts} />
        {shows(settings, "goal") ? (
          <div className={styles.goal}>
            <label htmlFor={goalId} className={styles.heading}>
              {t("goal.label")}
            </label>
            <input
              id={goalId}
              type="number"
              inputMode="numeric"
              min={GOAL.min}
              max={GOAL.max}
              step={GOAL.step}
              value={goalDraft ?? String(settings.goal)}
              aria-describedby={`${goalId}-hint`}
              onChange={(event) => typeGoal(event.currentTarget.value)}
              onBlur={settleGoal}
              className={cx(styles.input, styles.goalInput)}
            />
            <p id={`${goalId}-hint`} className={styles.goalHint}>
              {t("goal.hint")}
            </p>
          </div>
        ) : null}
      </section>

      {results ? (
        <section className={styles.group}>
          <h3 className={styles.heading}>{t("content.results")}</h3>
          <SegmentedControl<Form>
            label={t("content.form")}
            inline
            size="sm"
            value={settings.form}
            options={FORMS.map((form) => ({ value: form, label: t(FORM_NAMES[form]) }))}
            onChange={(form) => onChange({ form })}
          />
          <SegmentedControl<RecentCount>
            label={t("session.recent")}
            inline
            size="sm"
            value={settings.recent}
            options={RECENT_COUNTS.map((count) => ({ value: count, label: String(count) }))}
            onChange={(recent) => onChange({ recent })}
          />
        </section>
      ) : null}

      <section className={styles.group}>
        <h3 className={styles.heading}>{t("stats.title")}</h3>
        <StatsField settings={settings} onChange={onChange} />
      </section>
    </>
  );
};

export default ContentTab;
