"use client";

import { useId } from "react";

import type { Lookup } from "@/features/builder/model/usePlayerLookup";
import LevelRing from "@/features/widget/ui/LevelRing/LevelRing";
import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";
import { cx } from "@/shared/lib/cx";
import { useEarlyTyping } from "@/shared/lib/useEarlyTyping";
import Avatar from "@/shared/ui/Avatar/Avatar";
import Icon from "@/shared/ui/Icon/Icon";
import IconButton from "@/shared/ui/IconButton/IconButton";

import styles from "./MemberField.module.scss";

// What to say when FACEIT gave no player
const PROBLEMS: Readonly<Partial<Record<Lookup["status"], MessageKey>>> = {
  missing: "player.missing",
  "no-cs2": "player.noCs2",
  invalid: "player.invalid",
  failed: "player.failed",
  setup: "player.setup",
};

interface MemberFieldProps {
  number: number;
  nickname: string;
  lookup: Lookup;
  duplicate?: boolean;
  onChange: (nickname: string) => void;
  onRemove?: () => void;
}

// One place of the team: a nickname field, what FACEIT says, and a remove button
const MemberField = ({ number, nickname, lookup, duplicate = false, onChange, onRemove }: MemberFieldProps) => {
  const { t, format } = useI18n();
  const id = useId();
  const field = useEarlyTyping(nickname, onChange);
  const query = nickname.trim();
  const problemKey = duplicate ? "team.duplicate" : PROBLEMS[lookup.status];
  const problem = problemKey ? t(problemKey, { nickname: query }) : null;
  return (
    <li className={styles.member}>
      <div className={styles.row}>
        <label htmlFor={id} className="visually-hidden">
          {t("team.player", { number })}
        </label>
        <span aria-hidden="true" className={styles.number}>
          {number}
        </span>
        <div className={cx(styles.box, problem && styles.invalid)}>
          {lookup.status === "found" ? (
            <Avatar src={lookup.profile.avatar} name={lookup.profile.nickname} size={24} eager />
          ) : (
            <Icon name="search" size={16} className={styles.icon} />
          )}
          <input
            ref={field}
            id={id}
            type="search"
            value={nickname}
            maxLength={32}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder={t("player.placeholder")}
            aria-describedby={`${id}-status`}
            aria-invalid={problem ? true : undefined}
            onChange={(event) => onChange(event.currentTarget.value)}
            className={styles.input}
          />
          {lookup.status === "found" ? (
            <span className={styles.found}>
              <LevelRing
                level={lookup.profile.level}
                label={t("widget.level", { level: lookup.profile.level })}
                size={18}
              />
              {format.integer(lookup.profile.elo)}
            </span>
          ) : null}
        </div>
        {onRemove ? (
          <IconButton icon="close" label={t("team.remove", { number })} size="small" onClick={onRemove} />
        ) : null}
      </div>
      <output id={`${id}-status`} aria-live="polite" className={styles.status}>
        {lookup.status === "searching" ? t("player.searching", { nickname: query }) : null}
        {problem ? (
          <span className={styles.problem}>
            <Icon name="alert" size={14} />
            {problem}
          </span>
        ) : null}
        {lookup.status === "found" && !duplicate ? <span className="visually-hidden">{t("player.found")}</span> : null}
      </output>
    </li>
  );
};

export default MemberField;
