"use client";

import { useEffect, useRef, useState } from "react";

import type { Layout, WidgetSettings } from "@/features/widget/model/settings";
import type { WidgetText } from "@/features/widget/model/text";
import type { WidgetView } from "@/features/widget/model/view";
import Widget from "@/features/widget/ui/Widget/Widget";
import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";
import { cx } from "@/shared/lib/cx";
import IconButton from "@/shared/ui/IconButton/IconButton";
import SegmentedControl from "@/shared/ui/SegmentedControl/SegmentedControl";

import { photoStyle } from "../../model/photos";
import {
  applyPreset,
  matchingPreset,
  PRESET_GROUPS,
  PRESET_IDS,
  PRESET_NAMES,
  PRESETS,
  type PresetGroup,
  type PresetId,
} from "../../model/presets";
import { isMapScene, type Scene } from "../../model/stage";
import FitPreview from "../FitPreview/FitPreview";

import styles from "./PresetsTab.module.scss";

type Filter = "all" | PresetGroup;

// The name of each group of presets
const GROUP_NAMES: Readonly<Record<Filter, MessageKey>> = {
  all: "presets.all",
  cards: "presets.cards",
  bars: "presets.bars",
  compact: "presets.compact",
  text: "presets.text",
};

interface PresetsTabProps {
  settings: WidgetSettings;
  scene: Scene;
  view: WidgetView;
  text: WidgetText;
  onPick: (id: PresetId) => void;
  onTry: (id: PresetId | null) => void;
}

// How long a pointer rests on a tile before the stage tries the preset on
const TRY_DELAY = 120;

// Layouts that run long, drawn across the whole row so they stay readable
const WIDE = new Set<Layout>(["bar", "line", "chips"]);

// A preset as its tile draws it: still, without a title, at its own size
const tileSettings = (settings: WidgetSettings, id: PresetId): WidgetSettings => {
  const design = applyPreset(settings, id);
  return {
    ...design,
    scale: 100,
    entrance: "none",
    rotate: 0,
    label: "",
    effects: design.effects.filter((effect) => effect !== "count" && effect !== "pulse"),
  };
};

// Whole designs to start from, drawn with the player's numbers and sorted by kind
const PresetsTab = ({ settings, scene, view, text, onPick, onTry }: PresetsTabProps) => {
  const { t } = useI18n();
  const [filter, setFilter] = useState<Filter>("all");
  const timer = useRef(0);
  const current = matchingPreset(settings);
  const shown = PRESET_IDS.filter((id) => filter === "all" || PRESETS[id].group === filter);
  const backdrop = isMapScene(scene) ? photoStyle(scene, "tile") : undefined;

  // Stops trying a preset on when the tab goes away
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      onTry(null);
    },
    [onTry],
  );

  // Tries a preset on, or stops, after a short rest so tiles never flicker
  const tryOn = (id: PresetId | null) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => onTry(id), TRY_DELAY);
  };

  // Takes a preset, then stops trying it on
  const pick = (id: PresetId) => {
    onPick(id);
    window.clearTimeout(timer.current);
    onTry(null);
  };

  // Takes a preset of the shown kind at random, never the one already on
  const shuffle = () => {
    const others = shown.filter((id) => id !== current);
    const id = others[Math.floor(Math.random() * others.length)];
    if (id) pick(id);
  };

  return (
    <section className={styles.presets}>
      <div className={styles.intro}>
        <p className={styles.hint}>{t("presets.hint")}</p>
        <IconButton icon="shuffle" label={t("presets.random")} variant="outline" size="small" onClick={shuffle} />
      </div>
      <SegmentedControl<Filter>
        label={t("presets.filter")}
        hideLabel
        size="sm"
        fill
        wrap
        value={filter}
        options={(["all", ...PRESET_GROUPS] as const).map((entry) => ({ value: entry, label: t(GROUP_NAMES[entry]) }))}
        onChange={setFilter}
      />
      <ul className={styles.grid}>
        {shown.map((id) => (
          <li key={id} className={cx(WIDE.has(PRESETS[id].design.layout ?? "card") && styles.wide)}>
            <button
              type="button"
              aria-pressed={id === current}
              onClick={() => pick(id)}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") tryOn(id);
              }}
              onPointerLeave={() => tryOn(null)}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible")) tryOn(id);
              }}
              onBlur={() => tryOn(null)}
              className={cx(styles.tile, id === current && styles.on)}
            >
              <FitPreview max={0.8} style={backdrop} className={cx(styles.preview, backdrop && styles.photo)}>
                <Widget view={view} settings={tileSettings(settings, id)} text={text} />
              </FitPreview>
              <span className={styles.name}>{t(PRESET_NAMES[id])}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default PresetsTab;
