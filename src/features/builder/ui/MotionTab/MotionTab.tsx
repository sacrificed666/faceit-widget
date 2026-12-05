"use client";

import {
  ENTRANCES,
  hasEffect,
  ROTATIONS,
  toggleEffect,
  type Entrance,
  type Rotation,
  type WidgetSettings,
} from "@/features/widget/model/settings";
import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";
import Picker from "@/shared/ui/Picker/Picker";
import SegmentedControl from "@/shared/ui/SegmentedControl/SegmentedControl";
import Switch from "@/shared/ui/Switch/Switch";

import styles from "./MotionTab.module.scss";

interface MotionTabProps {
  settings: WidgetSettings;
  onChange: (change: Partial<WidgetSettings>) => void;
}

// The name of each entrance
const ENTRANCE_NAMES: Readonly<Record<Entrance, MessageKey>> = {
  none: "motion.entrance.none",
  fade: "motion.entrance.fade",
  rise: "motion.entrance.rise",
  slide: "motion.entrance.slide",
  drop: "motion.entrance.drop",
};

// How the widget moves: entrance, rotating stats, counting and the flash
const MotionTab = ({ settings, onChange }: MotionTabProps) => {
  const { t } = useI18n();
  return (
    <section className={styles.group}>
      <Picker<Entrance>
        label={t("motion.entrance")}
        hint={t("motion.entrance.hint")}
        inline
        value={settings.entrance}
        options={ENTRANCES.map((entrance) => ({ value: entrance, label: t(ENTRANCE_NAMES[entrance]) }))}
        onChange={(entrance) => onChange({ entrance })}
      />
      <div className={styles.field}>
        <SegmentedControl<Rotation>
          label={t("motion.rotate")}
          inline
          size="sm"
          value={settings.rotate}
          options={ROTATIONS.map((rotate) => ({
            value: rotate,
            label: rotate === 0 ? t("motion.rotate.off") : t("motion.seconds", { count: rotate }),
          }))}
          onChange={(rotate) => onChange({ rotate })}
        />
        <p className={styles.hint}>{t("motion.rotate.hint")}</p>
      </div>
      <div className={styles.switches}>
        <Switch
          label={t("effects.count")}
          hint={t("effects.count.hint")}
          checked={hasEffect(settings, "count")}
          onChange={(on) => onChange({ effects: toggleEffect(settings, "count", on) })}
        />
        <Switch
          label={t("effects.pulse")}
          hint={t("effects.pulse.hint")}
          checked={hasEffect(settings, "pulse")}
          onChange={(on) => onChange({ effects: toggleEffect(settings, "pulse", on) })}
        />
        <Switch
          label={t("effects.result")}
          hint={t("effects.result.hint")}
          checked={hasEffect(settings, "result")}
          onChange={(on) => onChange({ effects: toggleEffect(settings, "result", on) })}
        />
      </div>
    </section>
  );
};

export default MotionTab;
