"use client";

import { useId, useRef, useState } from "react";

import { useI18n } from "@/shared/i18n/useI18n";
import Icon from "@/shared/ui/Icon/Icon";

import type { Size } from "../Stage/Stage";

import styles from "./LinkPanel.module.scss";

// How long the word about copying stays
const STATUS_MS = 2500;

interface LinkPanelProps {
  href: string | null;
  size: Size | null;
  waiting?: string;
}

// The widget link with copy and open, and the size of the browser source
const LinkPanel = ({ href, size, waiting }: LinkPanelProps) => {
  const { t } = useI18n();
  const fieldId = useId();
  const field = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"copied" | "failed" | null>(null);
  const timer = useRef(0);

  // Copies the link, or selects it for copying by hand when the clipboard refuses
  const copy = async () => {
    if (!href) return;
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(href);
      setStatus("copied");
    } catch {
      field.current?.select();
      setStatus("failed");
    }
    timer.current = window.setTimeout(() => setStatus(null), STATUS_MS);
  };

  return (
    <div className={styles.link}>
      {href ? (
        <>
          <div className={styles.line}>
            <label htmlFor={fieldId} className={styles.label}>
              {t("link.label")}
            </label>
            {size ? (
              <span className={styles.size} title={t("link.size")}>
                <span className="visually-hidden">{`${t("link.size")}: `}</span>
                {`${String(size.width)} × ${String(size.height)} px`}
              </span>
            ) : null}
          </div>
          <div className={styles.actions}>
            <input
              ref={field}
              id={fieldId}
              readOnly
              value={href}
              translate="no"
              onFocus={(event) => event.currentTarget.select()}
              className={styles.field}
            />
            <button type="button" onClick={() => void copy()} className={styles.copy}>
              <Icon name={status === "copied" ? "check" : "copy"} size={16} />
              {status === "copied" ? t("link.copied") : t("link.copy")}
            </button>
            <a href={href} target="_blank" rel="noopener noreferrer" title={t("link.open")} className={styles.open}>
              <Icon name="external" size={16} />
              <span className="visually-hidden">{`${t("link.open")} (${t("external.newTab")})`}</span>
            </a>
          </div>
        </>
      ) : (
        <p className={styles.waiting}>{waiting ?? t("link.needPlayer")}</p>
      )}
      <output aria-live="polite" className={styles.status}>
        {status === "copied" ? t("link.copied") : status === "failed" ? t("link.copyFailed") : ""}
      </output>
    </div>
  );
};

export default LinkPanel;
