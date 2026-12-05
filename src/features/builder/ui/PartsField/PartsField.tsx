"use client";

import { LAYOUT_PARTS, PARTS, type Part, type WidgetSettings } from "@/features/widget/model/settings";
import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";
import Switch from "@/shared/ui/Switch/Switch";

import styles from "./PartsField.module.scss";

interface PartsFieldProps {
  settings: WidgetSettings;
  onChange: (parts: Part[]) => void;
}

// The name and hint of each part
const COPY: Readonly<Record<Part, { name: MessageKey; hint: MessageKey }>> = {
  avatar: { name: "parts.avatar", hint: "parts.avatar.hint" },
  name: { name: "parts.name", hint: "parts.name.hint" },
  rank: { name: "parts.rank", hint: "parts.rank.hint" },
  country: { name: "parts.country", hint: "parts.country.hint" },
  progress: { name: "parts.progress", hint: "parts.progress.hint" },
  goal: { name: "parts.goal", hint: "parts.goal.hint" },
  session: { name: "parts.session", hint: "parts.session.hint" },
  trend: { name: "parts.trend", hint: "parts.trend.hint" },
  recent: { name: "parts.recent", hint: "parts.recent.hint" },
  last: { name: "parts.last", hint: "parts.last.hint" },
  stats: { name: "parts.stats", hint: "parts.stats.hint" },
};

// A switch for every part the layout has room for
const PartsField = ({ settings, onChange }: PartsFieldProps) => {
  const { t } = useI18n();
  const room = LAYOUT_PARTS[settings.layout];
  // Turns a part on or off, keeping the order of the list
  const toggle = (part: Part, on: boolean) =>
    onChange(PARTS.filter((entry) => (entry === part ? on : settings.parts.includes(entry))));

  return (
    <div className={styles.list}>
      {PARTS.filter((part) => room.includes(part)).map((part) => (
        <Switch
          key={part}
          label={t(COPY[part].name)}
          hint={t(COPY[part].hint)}
          checked={settings.parts.includes(part)}
          onChange={(on) => toggle(part, on)}
        />
      ))}
    </div>
  );
};

export default PartsField;
