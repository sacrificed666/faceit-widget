"use client";

import { usePathname } from "next/navigation";
import { useId } from "react";

import { LOCALE_COOKIE, LOCALE_INFO, LOCALES, switchLocale, type Locale } from "@/shared/i18n/locales";
import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";
import type { ThemePreference } from "@/shared/lib/theme";
import Flag from "@/shared/ui/Flag/Flag";
import Icon from "@/shared/ui/Icon/Icon";
import type { IconName } from "@/shared/ui/Icon/icons";
import IconButton from "@/shared/ui/IconButton/IconButton";
import SegmentedControl from "@/shared/ui/SegmentedControl/SegmentedControl";

import { setTheme, useTheme } from "../../model/useTheme";
import { SETTINGS_DIALOG_ID } from "../ids";

import styles from "./SettingsDialog.module.scss";

const ONE_YEAR = 60 * 60 * 24 * 365;

const THEMES: ReadonlyArray<{ value: ThemePreference; label: MessageKey; icon: IconName }> = [
  { value: "system", label: "settings.theme.system", icon: "monitor" },
  { value: "light", label: "settings.theme.light", icon: "sun" },
  { value: "dark", label: "settings.theme.dark", icon: "moon" },
];

// Remembers the language for the next visit to the bare address
const rememberLocale = (locale: Locale) => {
  const secure = location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${ONE_YEAR}; samesite=lax${secure}`;
};

// Settings panel: appearance and language
const SettingsDialog = () => {
  const { locale, t } = useI18n();
  const pathname = usePathname();
  const theme = useTheme();
  const titleId = useId();
  const languagesId = useId();

  return (
    <dialog id={SETTINGS_DIALOG_ID} popover="auto" aria-labelledby={titleId} className={styles.panel}>
      <div className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {t("settings.title")}
        </h2>
        <IconButton
          icon="close"
          label={t("settings.close")}
          variant="inset"
          size="small"
          iconSize={16}
          popoverTarget={SETTINGS_DIALOG_ID}
          popoverTargetAction="hide"
        />
      </div>
      <SegmentedControl
        label={t("settings.theme")}
        fill
        options={THEMES.map((entry) => ({ value: entry.value, label: t(entry.label), icon: entry.icon }))}
        value={theme}
        onChange={setTheme}
      />
      <div className={styles.languages}>
        <h3 id={languagesId} className={styles.legend}>
          {t("settings.language")}
        </h3>
        <details className={styles.picker}>
          <summary className={styles.current}>
            <Flag country={LOCALE_INFO[locale].flag} height={14} />
            <span className={styles.currentName} lang={locale}>
              {LOCALE_INFO[locale].name}
            </span>
            <Icon name="chevronDown" size={16} className={styles.chevron} />
          </summary>
          <ul aria-labelledby={languagesId} className={styles.grid}>
            {LOCALES.map((entry) => (
              <li key={entry}>
                <a
                  href={switchLocale(pathname, entry)}
                  hrefLang={entry}
                  lang={entry}
                  aria-current={entry === locale ? "true" : undefined}
                  onClick={() => rememberLocale(entry)}
                  className={styles.language}
                >
                  <Flag country={LOCALE_INFO[entry].flag} height={14} />
                  {LOCALE_INFO[entry].name}
                </a>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </dialog>
  );
};

export default SettingsDialog;
