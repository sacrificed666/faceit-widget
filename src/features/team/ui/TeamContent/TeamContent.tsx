"use client";

import { useId } from "react";

import StatsField from "@/features/builder/ui/StatsField/StatsField";
import { cleanLabel, MAX_LABEL, parseLabel, type WidgetSettings } from "@/features/widget/model/settings";
import { LOCALE_INFO, LOCALES, type Locale } from "@/shared/i18n/locales";
import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";
import { graphemes } from "@/shared/lib/graphemes";
import Flag from "@/shared/ui/Flag/Flag";
import Picker from "@/shared/ui/Picker/Picker";
import SegmentedControl from "@/shared/ui/SegmentedControl/SegmentedControl";
import Switch from "@/shared/ui/Switch/Switch";

import {
  TEAM_LAYOUTS,
  TEAM_PARTS,
  TEAM_SORTS,
  type TeamLayout,
  type TeamPart,
  type TeamSettings,
  type TeamSort,
} from "../../model/team";

import styles from "./TeamContent.module.scss";

// The name of each layout of a team
const LAYOUT_NAMES: Readonly<Record<TeamLayout, MessageKey>> = {
  list: "team.layout.list",
  row: "team.layout.row",
  compact: "team.layout.compact",
};

// The name of each order of the players
const SORT_NAMES: Readonly<Record<TeamSort, MessageKey>> = {
  elo: "team.sort.elo",
  order: "team.sort.order",
};

// The name of each part a team can show
const PART_NAMES: Readonly<Record<TeamPart, MessageKey>> = {
  average: "widget.team.average",
  avatar: "parts.avatar",
  flag: "team.part.flag",
  rank: "parts.rank",
  form: "parts.recent",
  today: "team.part.today",
  stats: "parts.stats",
};

type Team = Omit<TeamSettings, "players">;

interface TeamContentProps {
  team: Team;
  language: Locale;
  onTeam: (change: Partial<Team>) => void;
  onLook: (change: Partial<WidgetSettings>) => void;
  onLanguage: (language: Locale) => void;
}

// What the team shows: layout, order, title, parts, stats and its language
const TeamContent = ({ team, language, onTeam, onLook, onLanguage }: TeamContentProps) => {
  const { t } = useI18n();
  const titleId = useId();
  // Turns a part on or off, keeping the order of the list
  const toggle = (part: TeamPart, on: boolean) =>
    onTeam({ parts: TEAM_PARTS.filter((entry) => (entry === part ? on : team.parts.includes(entry))) });
  return (
    <>
      <section className={styles.group}>
        <SegmentedControl<TeamLayout>
          label={t("layout.title")}
          fill
          size="sm"
          value={team.layout}
          options={TEAM_LAYOUTS.map((layout) => ({ value: layout, label: t(LAYOUT_NAMES[layout]) }))}
          onChange={(layout) => onTeam({ layout })}
        />
        <SegmentedControl<TeamSort>
          label={t("team.sort")}
          inline
          size="sm"
          value={team.sort}
          options={TEAM_SORTS.map((sort) => ({ value: sort, label: t(SORT_NAMES[sort]) }))}
          onChange={(sort) => onTeam({ sort })}
        />
      </section>
      <section className={styles.group}>
        <div className={styles.line}>
          <label htmlFor={titleId} className={styles.heading}>
            {t("type.label")}
          </label>
          <span aria-hidden="true" className={styles.count}>
            {`${String(graphemes(team.look.label).length)}/${String(MAX_LABEL)}`}
          </span>
        </div>
        <input
          id={titleId}
          value={team.look.label}
          maxLength={MAX_LABEL * 2}
          autoComplete="off"
          spellCheck={false}
          placeholder={t("widget.team.title")}
          onChange={(event) => onLook({ label: cleanLabel(event.currentTarget.value) })}
          onBlur={(event) => onLook({ label: parseLabel(event.currentTarget.value) })}
          className={styles.input}
        />
      </section>
      <section className={styles.group}>
        <h3 className={styles.heading}>{t("parts.title")}</h3>
        <div className={styles.switches}>
          {TEAM_PARTS.map((part) => (
            <Switch
              key={part}
              label={t(PART_NAMES[part])}
              checked={team.parts.includes(part)}
              onChange={(on) => toggle(part, on)}
            />
          ))}
        </div>
      </section>
      {team.parts.includes("stats") ? (
        <section className={styles.group}>
          <h3 className={styles.heading}>{t("stats.title")}</h3>
          <p className={styles.count}>{t("team.stats.hint")}</p>
          <StatsField settings={{ ...team.look, parts: ["stats"] }} onChange={onLook} labels={false} />
        </section>
      ) : null}
      <section className={styles.group}>
        <Picker<Locale>
          label={t("look.language")}
          hint={t("look.language.hint")}
          value={language}
          options={LOCALES.map((entry) => ({
            value: entry,
            label: LOCALE_INFO[entry].name,
            lang: entry,
            mark: <Flag country={LOCALE_INFO[entry].flag} height={14} />,
          }))}
          onChange={onLanguage}
        />
      </section>
    </>
  );
};

export default TeamContent;
