"use client";

import type { Profile } from "@/features/player/model/types";
import {
  COUNTS,
  GAPS,
  type Count,
  type Gap,
  type WidgetLink,
  type WidgetSettings,
} from "@/features/widget/model/settings";
import { LOCALE_INFO, LOCALES, type Locale } from "@/shared/i18n/locales";
import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";
import Flag from "@/shared/ui/Flag/Flag";
import Picker from "@/shared/ui/Picker/Picker";
import SegmentedControl from "@/shared/ui/SegmentedControl/SegmentedControl";

import LinkImport from "../LinkImport/LinkImport";
import ShareTools from "../ShareTools/ShareTools";

import styles from "./SessionTab.module.scss";

interface SessionTabProps {
  settings: WidgetSettings;
  language: Locale;
  player?: Profile | null;
  onChange: (change: Partial<WidgetSettings>) => void;
  onLanguage: (language: Locale) => void;
  onLoad: (link: WidgetLink, nickname: string | null) => void;
}

// The name and the hint of each way to count
const COUNT_COPY: Readonly<Record<Count, { name: MessageKey; hint: MessageKey }>> = {
  stream: { name: "session.count.stream", hint: "session.count.stream.hint" },
  today: { name: "session.count.today", hint: "session.count.today.hint" },
};

// What the session counts, its break, the widget language and old links
const SessionTab = ({ settings, language, player = null, onChange, onLanguage, onLoad }: SessionTabProps) => {
  const { t, format } = useI18n();
  return (
    <>
      <section className={styles.group}>
        <div className={styles.field}>
          <SegmentedControl<Count>
            label={t("session.count")}
            fill
            size="sm"
            value={settings.count}
            options={COUNTS.map((count) => ({ value: count, label: t(COUNT_COPY[count].name) }))}
            onChange={(count) => onChange({ count })}
          />
          <p className={styles.hint}>{t(COUNT_COPY[settings.count].hint)}</p>
        </div>
        {settings.count === "stream" ? (
          <div className={styles.field}>
            <SegmentedControl<Gap>
              label={t("session.gap")}
              fill
              size="sm"
              value={settings.gap}
              options={GAPS.map((gap) => ({
                value: gap,
                label: format.hours(gap),
                title: t("count.hours", { count: gap }),
              }))}
              onChange={(gap) => onChange({ gap })}
            />
            <p className={styles.hint}>{t("session.gap.hint")}</p>
          </div>
        ) : null}
      </section>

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
      <ShareTools player={player} language={language} />
      <section className={styles.group}>
        <LinkImport onLoad={onLoad} />
      </section>
    </>
  );
};

export default SessionTab;
