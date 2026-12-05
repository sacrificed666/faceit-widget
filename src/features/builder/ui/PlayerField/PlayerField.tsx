"use client";

import { useId } from "react";

import LevelRing from "@/features/widget/ui/LevelRing/LevelRing";
import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";
import { cx } from "@/shared/lib/cx";
import { faceitProfileUrl } from "@/shared/lib/urls";
import { useEarlyTyping } from "@/shared/lib/useEarlyTyping";
import Avatar from "@/shared/ui/Avatar/Avatar";
import ExternalLink from "@/shared/ui/ExternalLink/ExternalLink";
import Flag from "@/shared/ui/Flag/Flag";
import Icon from "@/shared/ui/Icon/Icon";

import type { Lookup } from "../../model/usePlayerLookup";

import styles from "./PlayerField.module.scss";

// What to say when FACEIT gave no player
const PROBLEMS: Readonly<Partial<Record<Lookup["status"], MessageKey>>> = {
  missing: "player.missing",
  "no-cs2": "player.noCs2",
  invalid: "player.invalid",
  failed: "player.failed",
  setup: "player.setup",
};

interface PlayerFieldProps {
  nickname: string;
  lookup: Lookup;
  onChange: (nickname: string) => void;
}

// The nickname field and what FACEIT answered about it
const PlayerField = ({ nickname, lookup, onChange }: PlayerFieldProps) => {
  const { t, format } = useI18n();
  const inputId = useId();
  const hintId = useId();
  const statusId = useId();
  const field = useEarlyTyping(nickname, onChange);
  const query = nickname.trim();
  const problemKey = PROBLEMS[lookup.status];
  const problem = problemKey ? t(problemKey, { nickname: query }) : null;

  return (
    <div className={styles.field}>
      <label htmlFor={inputId} className={styles.label}>
        {t("player.label")}
      </label>
      <div className={cx(styles.box, problem && styles.invalid)}>
        <Icon name="search" size={18} className={styles.icon} />
        <input
          ref={field}
          id={inputId}
          type="search"
          value={nickname}
          maxLength={32}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          placeholder={t("player.placeholder")}
          aria-describedby={`${hintId} ${statusId}`}
          aria-invalid={problem ? true : undefined}
          onChange={(event) => onChange(event.currentTarget.value)}
          className={styles.input}
        />
      </div>
      <p id={hintId} className={styles.hint}>
        {t("player.hint")}
      </p>
      <output id={statusId} aria-live="polite" className={styles.status}>
        {lookup.status === "searching" ? (
          <p className={styles.searching}>{t("player.searching", { nickname: query })}</p>
        ) : null}
        {problem ? (
          <p className={styles.problem}>
            <Icon name="alert" size={16} />
            {problem}
          </p>
        ) : null}
        {lookup.status === "found" ? (
          <div className={styles.found}>
            <Avatar src={lookup.profile.avatar} name={lookup.profile.nickname} size={44} eager />
            <div className={styles.who}>
              <p className={styles.nickname}>
                <span translate="no">{lookup.profile.nickname}</span>
                {lookup.profile.country ? (
                  <Flag country={lookup.profile.country} height={12} label={format.country(lookup.profile.country)} />
                ) : null}
              </p>
              <p className={styles.facts}>
                <span className={styles.check}>
                  <Icon name="check" size={14} />
                  {t("player.found")}
                </span>
                <span className={styles.level}>
                  <LevelRing level={lookup.profile.level} label="" size={16} />
                  {t("widget.level", { level: lookup.profile.level })}
                </span>
                <span>{`${format.integer(lookup.profile.elo)} ELO`}</span>
                {lookup.profile.region ? <span>{t("player.region", { region: lookup.profile.region })}</span> : null}
              </p>
            </div>
            <ExternalLink
              href={faceitProfileUrl(lookup.profile.nickname)}
              variant="icon"
              label={t("player.profile")}
              className={styles.profile}
            />
          </div>
        ) : null}
      </output>
    </div>
  );
};

export default PlayerField;
