"use client";

import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";
import Notice from "@/shared/ui/Notice/Notice";

import styles from "./ObsGuide.module.scss";

const STEPS: readonly MessageKey[] = ["obs.step.source", "obs.step.url", "obs.step.css", "obs.step.done"];

// The steps to show the widget in OBS, and how sessions work
const ObsGuide = () => {
  const { t } = useI18n();
  return (
    <div className={styles.guide}>
      <ol className={styles.steps}>
        {STEPS.map((step, index) => (
          <li key={step} className={styles.step}>
            <span aria-hidden="true" className={styles.number}>
              {index + 1}
            </span>
            <span>{t(step)}</span>
          </li>
        ))}
      </ol>
      <p className={styles.note}>{t("obs.streamlabs")}</p>
      <p className={styles.note}>{t("link.private")}</p>
      <Notice title={t("parts.session")}>{t("obs.session")}</Notice>
    </div>
  );
};

export default ObsGuide;
