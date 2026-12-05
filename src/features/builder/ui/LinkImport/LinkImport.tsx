"use client";

import { useId, useRef, useState } from "react";

import { readWidgetLink, type WidgetLink } from "@/features/widget/model/settings";
import { readSnapshot } from "@/features/widget/model/snapshot";
import { useI18n } from "@/shared/i18n/useI18n";

import styles from "./LinkImport.module.scss";

// What the field says after a paste
const MESSAGES = { done: "import.done", gone: "import.gone", invalid: "import.invalid" } as const;

interface LinkImportProps {
  onLoad: (link: WidgetLink, nickname: string | null) => void;
}

// Loads a pasted widget link: its look at once, its player once FACEIT answers
const LinkImport = ({ onLoad }: LinkImportProps) => {
  const { t } = useI18n();
  const fieldId = useId();
  const hintId = useId();
  const [status, setStatus] = useState<"done" | "gone" | "invalid" | null>(null);
  const latest = useRef(0);

  // Reads the link and asks for the nickname of its player; a newer paste wins
  const load = async (href: string) => {
    const attempt = ++latest.current;
    if (href.trim() === "") {
      setStatus(null);
      return;
    }
    const link = readWidgetLink(href);
    if (!link) {
      setStatus("invalid");
      return;
    }
    try {
      const response = await fetch(`/api/players/${link.playerId}`);
      const snapshot = response.ok ? readSnapshot(await response.json()) : null;
      if (attempt !== latest.current) return;
      // A player FACEIT no longer knows empties the field, never keeps the one before
      const gone = response.status === 404;
      onLoad(link, snapshot?.nickname ?? (gone ? "" : null));
      setStatus(gone ? "gone" : "done");
    } catch {
      if (attempt !== latest.current) return;
      onLoad(link, null);
      setStatus("done");
    }
  };

  return (
    <details className={styles.import}>
      <summary className={styles.summary}>{t("import.summary")}</summary>
      <div className={styles.body}>
        <label htmlFor={fieldId} className={styles.label}>
          {t("import.label")}
        </label>
        <input
          id={fieldId}
          type="url"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          placeholder={t("import.placeholder")}
          aria-describedby={hintId}
          aria-invalid={status === "invalid" ? true : undefined}
          onChange={(event) => void load(event.currentTarget.value)}
          className={styles.field}
        />
        <p id={hintId} className={styles.hint}>
          {t("import.hint")}
        </p>
        <output aria-live="polite" className={status === "invalid" || status === "gone" ? styles.problem : styles.done}>
          {status ? t(MESSAGES[status]) : ""}
        </output>
      </div>
    </details>
  );
};

export default LinkImport;
