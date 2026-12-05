"use client";

import { useEffect, useId, useRef, useState } from "react";

import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";
import Icon from "@/shared/ui/Icon/Icon";

import { cleanCommand, DEFAULT_NAMES, type ChatKind } from "../../model/commands";

import styles from "./CommandRow.module.scss";

// How long the word about copying stays
const STATUS_MS = 2500;

// What each command answers
const KIND_NAMES: Readonly<Record<ChatKind, MessageKey>> = {
  elo: "chat.kind.elo",
  today: "chat.kind.today",
  last: "chat.kind.last",
  stats: "chat.kind.stats",
  rank: "chat.kind.rank",
};

interface CommandRowProps {
  number: number;
  kind: ChatKind;
  name: string;
  taken?: boolean;
  line: string;
  replyUrl: string;
  onName: (name: string) => void;
}

// One command: its name, what it answers, the line for the bot and its answer now
const CommandRow = ({ number, kind, name, taken = false, line, replyUrl, onName }: CommandRowProps) => {
  const { t } = useI18n();
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const timer = useRef(0);
  const [status, setStatus] = useState<"copied" | "failed" | null>(null);
  const [reply, setReply] = useState<{ url: string; text: string } | null>(null);

  // Asks for the answer the bot will give, again when the address changes
  useEffect(() => {
    const controller = new AbortController();
    fetch(replyUrl, { signal: controller.signal })
      .then(async (response) => (response.ok ? response.text() : null))
      .then((text) => {
        if (text) setReply({ url: replyUrl, text });
      })
      .catch(() => {});
    return () => controller.abort();
  }, [replyUrl]);

  // Copies the line, or selects it for copying by hand when the clipboard refuses
  const copy = async () => {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(line);
      setStatus("copied");
    } catch {
      field.current?.select();
      setStatus("failed");
    }
    timer.current = window.setTimeout(() => setStatus(null), STATUS_MS);
  };

  return (
    <li className={styles.command}>
      <div className={styles.head}>
        <label htmlFor={`${id}-name`} className="visually-hidden">
          {t("chat.name", { number })}
        </label>
        <input
          id={`${id}-name`}
          value={name}
          maxLength={24}
          autoComplete="off"
          spellCheck={false}
          aria-describedby={taken ? `${id}-kind ${id}-taken` : `${id}-kind`}
          aria-invalid={taken ? true : undefined}
          onChange={(event) => onName(cleanCommand(event.currentTarget.value))}
          onBlur={(event) => {
            if (!cleanCommand(event.currentTarget.value)) onName(DEFAULT_NAMES[kind]);
          }}
          className={styles.name}
        />
        <p id={`${id}-kind`} className={styles.kind}>
          {t(KIND_NAMES[kind])}
        </p>
      </div>
      {taken ? (
        <p id={`${id}-taken`} className={styles.taken}>
          <Icon name="alert" size={14} />
          {t("chat.duplicate", { name })}
        </p>
      ) : null}
      <div className={styles.copyRow}>
        <label htmlFor={`${id}-line`} className="visually-hidden">
          {t("chat.line", { number })}
        </label>
        <input
          ref={field}
          id={`${id}-line`}
          readOnly
          value={line}
          translate="no"
          onFocus={(event) => event.currentTarget.select()}
          className={styles.line}
        />
        <button type="button" onClick={() => void copy()} className={styles.copy}>
          <Icon name={status === "copied" ? "check" : "copy"} size={16} />
          {status === "copied" ? t("chat.copied") : t("link.copy")}
        </button>
      </div>
      <output aria-live="polite" className="visually-hidden">
        {status === "copied" ? t("chat.copied") : status === "failed" ? t("link.copyFailed") : ""}
      </output>
      {reply?.url === replyUrl ? (
        <figure className={styles.reply}>
          <figcaption className={styles.replyLabel}>{t("chat.reply")}</figcaption>
          <blockquote translate="no" className={styles.replyText}>
            {reply.text}
          </blockquote>
        </figure>
      ) : null}
    </li>
  );
};

export default CommandRow;
