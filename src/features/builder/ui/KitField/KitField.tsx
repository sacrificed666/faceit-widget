"use client";

import { useId } from "react";

import { levelOf } from "@/features/player/model/levels";
import type { WidgetSettings } from "@/features/widget/model/settings";
import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";

import { KIT_IDS, KITS, matchingKit, type KitId } from "../../model/kits";

import styles from "./KitField.module.scss";

// The name of each kit
const KIT_NAMES: Readonly<Record<KitId, MessageKey>> = {
  classic: "kit.classic",
  glass: "kit.glass",
  neon: "kit.neon",
  paper: "kit.paper",
  clean: "kit.clean",
  arena: "kit.arena",
  tech: "kit.tech",
  ember: "kit.ember",
  frost: "kit.frost",
  royal: "kit.royal",
  mono: "kit.mono",
  retro: "kit.retro",
};

// The colours each theme gives a kit that leaves them on auto
const THEME = {
  dark: { surface: "#0f1011", ink: "#f5f5f3" },
  light: { surface: "#fcfcfb", ink: "#111110" },
} as const;

// A checkerboard for a kit without a background, a sheen for glass
const CLEAR = "repeating-conic-gradient(#3a3b3f 0 25%, #2a2b2e 0 50%) 0 0 / 10px 10px";
const SHEEN = "linear-gradient(180deg, rgb(255 255 255 / 22%), transparent 60%)";

// The font each typeface of the widget is drawn with
const FAMILY: Readonly<Record<WidgetSettings["font"], string>> = {
  montserrat: "var(--font-montserrat)",
  golos: "var(--font-golos)",
  rubik: "var(--font-rubik)",
  unbounded: "var(--font-unbounded)",
  oswald: "var(--font-oswald)",
  exo: "var(--font-exo)",
  play: "var(--font-play)",
  tektur: "var(--font-tektur)",
  jura: "var(--font-jura)",
  russo: "var(--font-russo)",
  pixel: "var(--font-pixel)",
};

interface KitFieldProps {
  settings: WidgetSettings;
  level: number;
  onPick: (kit: KitId) => void;
}

// Ready looks as small samples in their own colours and type; the layout stays
const KitField = ({ settings, level, onPick }: KitFieldProps) => {
  const { t } = useI18n();
  const name = useId();
  const current = matchingKit(settings);
  return (
    <fieldset className={styles.field}>
      <legend className={styles.legend}>{t("kits.title")}</legend>
      <div className={styles.grid}>
        {KIT_IDS.map((id) => {
          const kit = KITS[id];
          const surface = kit.surface === "auto" ? THEME[kit.theme].surface : `#${kit.surface}`;
          const ink = kit.ink === "auto" ? THEME[kit.theme].ink : `#${kit.ink}`;
          const accent = kit.accent === "level" ? levelOf(level).color : `#${kit.accent}`;
          return (
            <label key={id} className={styles.option}>
              <input
                type="radio"
                name={name}
                value={id}
                checked={id === current}
                onChange={() => onPick(id)}
                className={styles.input}
              />
              <span
                aria-hidden="true"
                className={styles.sample}
                style={{
                  background: kit.fill === "none" ? CLEAR : kit.fill === "glass" ? `${SHEEN}, ${surface}` : surface,
                  textShadow: kit.fill === "none" ? "0 1px 2px rgb(0 0 0 / 80%)" : undefined,
                  color: ink,
                  fontFamily: FAMILY[kit.font],
                  borderRadius: `${String(Math.min(kit.radius, 14) / 2)}px`,
                  borderColor: kit.border === "accent" ? accent : "transparent",
                  boxShadow: kit.shadow === "glow" ? `0 0 10px -2px ${accent}` : undefined,
                }}
              >
                <span className={styles.dot} style={{ background: accent }} />
                1684
              </span>
              <span className={styles.name}>{t(KIT_NAMES[id])}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
};

export default KitField;
