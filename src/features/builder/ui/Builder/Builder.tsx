"use client";

import { useCallback, useRef, useState } from "react";

import type { MatchLine, Snapshot } from "@/features/player/model/types";
import { RESULT_MS, resultOf, type MatchResult } from "@/features/widget/model/result";
import { SAMPLE_SESSION, SAMPLE_SNAPSHOT } from "@/features/widget/model/sample";
import type { SessionRecord } from "@/features/widget/model/session";
import { DEFAULT_SETTINGS, widgetHref, type WidgetLink, type WidgetSettings } from "@/features/widget/model/settings";
import { widgetText, type WidgetMessages } from "@/features/widget/model/text";
import { buildView } from "@/features/widget/model/view";
import type { Flash } from "@/features/widget/ui/Widget/Widget";
import type { Locale } from "@/shared/i18n/locales";
import { useI18n } from "@/shared/i18n/useI18n";
import { cx } from "@/shared/lib/cx";
import { useKeepFocusClear } from "@/shared/lib/keepFocusClear";
import { useOrigin } from "@/shared/lib/useOrigin";
import Icon from "@/shared/ui/Icon/Icon";
import Panel from "@/shared/ui/Panel/Panel";
import Tabs from "@/shared/ui/Tabs/Tabs";

import { applyPreset, type PresetId } from "../../model/presets";
import type { StageState } from "../../model/stage";
import { updateBuilder, useBuilder } from "../../model/store";
import { usePlayerLookup, type Lookup } from "../../model/usePlayerLookup";
import ContentTab from "../ContentTab/ContentTab";
import LinkPanel from "../LinkPanel/LinkPanel";
import MotionTab from "../MotionTab/MotionTab";
import ObsGuide from "../ObsGuide/ObsGuide";
import PlayerField from "../PlayerField/PlayerField";
import PresetsTab from "../PresetsTab/PresetsTab";
import SessionTab from "../SessionTab/SessionTab";
import Stage, { type Size } from "../Stage/Stage";
import StyleTab from "../StyleTab/StyleTab";

import styles from "./Builder.module.scss";

// How much ELO a played match moves on the preview, about what FACEIT gives
const TRIAL_ELO = 25;

// How many places in the region a played match moves on the preview
const TRIAL_PLACES = 6;

// How long the preview glows after a played match
const FLASH_MS = 1600;

type TabId = "presets" | "content" | "style" | "motion" | "session";

interface BuilderProps {
  widgetMessages: Readonly<Partial<Record<Locale, WidgetMessages>>>;
}

// The numbers the preview shows: the found player, or the sample until then
const previewSnapshot = (lookup: Lookup): Snapshot => {
  if (lookup.status !== "found") return SAMPLE_SNAPSHOT;
  return lookup.snapshot ?? { ...lookup.profile, ranking: null, countryRanking: null, matches: [] };
};

// A played match on the preview, shaped like the latest real one
const trialMatch = (won: boolean, index: number, template: MatchLine | undefined): MatchLine => ({
  id: `trial-${String(index)}`,
  finishedAt: Date.UTC(2030, 0, 1) + index,
  map: template?.map ?? "de_mirage",
  won,
  teamScore: won ? 13 : 9,
  opponentScore: won ? 9 : 13,
  rounds: template?.rounds ?? 22,
  kills: template?.kills ?? 18,
  deaths: template?.deaths ?? 16,
  assists: template?.assists ?? 4,
  adr: template?.adr ?? 80,
  hsPercent: template?.hsPercent ?? 50,
  mvps: template?.mvps ?? 3,
  rating: template?.rating ?? 1,
});

// The ELO the played matches won or lost together
const trialChange = (results: readonly boolean[]): number =>
  results.reduce((total, won) => total + (won ? TRIAL_ELO : -TRIAL_ELO), 0);

// The preview with the played matches on top of the real or sample numbers
const withTrial = (base: Snapshot, results: readonly boolean[]): { snapshot: Snapshot; session: SessionRecord } => {
  const wins = results.filter(Boolean).length;
  const losses = results.length - wins;
  const played = results.map((won, index) => trialMatch(won, index, base.matches[0])).toReversed();
  const last = SAMPLE_SESSION.trend.at(-1) ?? base.elo;
  const before = SAMPLE_SESSION.trend.map((elo) => elo - last + base.elo);
  const after = results.map((_, index) => base.elo + trialChange(results.slice(0, index + 1)));
  return {
    snapshot: { ...base, elo: base.elo + trialChange(results), matches: [...played, ...base.matches] },
    session: {
      change: SAMPLE_SESSION.change + trialChange(results),
      wins: SAMPLE_SESSION.wins + wins,
      losses: SAMPLE_SESSION.losses + losses,
      rankChange: (SAMPLE_SESSION.rankChange ?? 0) + (wins - losses) * TRIAL_PLACES,
      trend: [...before, ...after],
    },
  };
};

// Changes part of the look and keeps the rest
const changeSettings = (change: Partial<WidgetSettings>) =>
  updateBuilder((state) => ({ ...state, settings: { ...state.settings, ...change } }));

// A whole look replaced at once, with what was there before
interface Undo {
  settings: WidgetSettings;
  language: Locale | null;
  after: WidgetSettings;
  afterLanguage: Locale | null;
}

// Whether two looks are the same in every setting, lists by their entries
const sameLook = (a: WidgetSettings, b: WidgetSettings): boolean =>
  Object.entries(a).every(([key, value]) => JSON.stringify(value) === JSON.stringify(Reflect.get(b, key)));

// Changes part of the stage and keeps the rest
const changeStage = (change: Partial<StageState>) =>
  updateBuilder((state) => ({ ...state, stage: { ...state.stage, ...change } }));

// Takes the player, the language and the look of a pasted link
const loadLink = (link: WidgetLink, nickname: string | null) =>
  updateBuilder((state) => ({
    ...state,
    nickname: nickname ?? state.nickname,
    language: link.locale,
    settings: link.settings,
  }));

// The builder: a panel of presets and settings, the stage and the guide
const Builder = ({ widgetMessages }: BuilderProps) => {
  const { locale, t } = useI18n();
  const { nickname, language: chosen, settings, stage } = useBuilder();
  const lookup = usePlayerLookup(nickname);
  const origin = useOrigin();
  const [tab, setTab] = useState<TabId>("presets");
  const [size, setSize] = useState<Size | null>(null);
  const [trial, setTrial] = useState<boolean[]>([]);
  const [flash, setFlash] = useState<Flash>(null);
  const [trying, setTrying] = useState<PresetId | null>(null);
  const [undo, setUndo] = useState<Undo | null>(null);
  const [outcome, setOutcome] = useState<MatchResult | null>(null);
  const flashTimer = useRef(0);
  const outcomeTimer = useRef(0);
  const tryingNow = useRef<PresetId | null>(null);
  const seen = useRef<Size | null>(null);
  const sidebar = useRef<HTMLElement>(null);
  useKeepFocusClear(sidebar);
  const language = chosen ?? locale;
  const text = widgetText(language, widgetMessages[language] ?? {});
  const preview = withTrial(previewSnapshot(lookup), trial);
  const view = buildView(preview.snapshot, settings, preview.session);
  const tried = trying ? applyPreset(settings, trying) : settings;
  const canUndo = undo !== null && sameLook(settings, undo.after) && chosen === undo.afterLanguage;
  const href = lookup.status === "found" && origin ? widgetHref(origin, language, lookup.profile.id, settings) : null;

  // Tries a preset on the stage, noted at once so the size waits for the real look
  const tryPreset = useCallback((id: PresetId | null) => {
    tryingNow.current = id;
    setTrying(id);
  }, []);

  // Takes the size of the real look, never of a preset only tried on
  const measured = useCallback((next: Size) => {
    seen.current = next;
    if (tryingNow.current === null) setSize(next);
  }, []);

  // Changes the whole look at once and keeps the old one for undo
  const replaceLook = (after: WidgetSettings, afterLanguage: Locale | null) => {
    setUndo({ settings, language: chosen, after, afterLanguage });
    updateBuilder((state) => ({ ...state, language: afterLanguage, settings: after }));
  };

  // Puts a preset over the settings, keeping a tried-on size
  const pickPreset = (id: PresetId) => {
    if (tryingNow.current === id && seen.current) setSize(seen.current);
    replaceLook(applyPreset(settings, id), chosen);
  };

  // Brings back the look and the language from before a preset or a reset
  const undoLook = () => {
    if (undo) updateBuilder((state) => ({ ...state, language: undo.language, settings: undo.settings }));
    setUndo(null);
  };

  // Plays a match on the preview, or starts it over, with a glow for the result
  const play = (result: "win" | "loss" | null) => {
    window.clearTimeout(flashTimer.current);
    window.clearTimeout(outcomeTimer.current);
    setFlash(null);
    setOutcome(null);
    if (result === null) {
      setTrial([]);
      return;
    }
    const won = result === "win";
    const match = trialMatch(won, trial.length, previewSnapshot(lookup).matches[0]);
    setTrial((previous) => [...previous, won]);
    requestAnimationFrame(() => {
      setFlash(result);
      setOutcome({ ...resultOf(match, won ? TRIAL_ELO : -TRIAL_ELO), id: `${match.id}-${String(Date.now())}` });
    });
    flashTimer.current = window.setTimeout(() => setFlash(null), FLASH_MS);
    outcomeTimer.current = window.setTimeout(() => setOutcome(null), RESULT_MS);
  };

  return (
    <div className={styles.builder}>
      <div className={styles.workspace}>
        <aside aria-label={t("builder.label")} ref={sidebar} className={styles.sidebar}>
          <h2 className="visually-hidden">{t("builder.label")}</h2>
          <div className={styles.player}>
            <PlayerField
              nickname={nickname}
              lookup={lookup}
              onChange={(next) => updateBuilder((state) => ({ ...state, nickname: next }))}
            />
          </div>
          <Tabs<TabId>
            label={t("builder.label")}
            value={tab}
            onChange={setTab}
            sticky
            className={styles.tabs}
            tabs={[
              {
                value: "presets",
                label: t("tab.presets"),
                icon: "grid",
                content: (
                  <PresetsTab
                    settings={settings}
                    scene={stage.scene}
                    view={view}
                    text={text}
                    onPick={pickPreset}
                    onTry={tryPreset}
                  />
                ),
              },
              {
                value: "content",
                label: t("tab.content"),
                icon: "list",
                content: <ContentTab settings={settings} elo={view.elo} onChange={changeSettings} />,
              },
              {
                value: "style",
                label: t("tab.style"),
                icon: "droplet",
                content: <StyleTab settings={settings} level={view.level} onChange={changeSettings} />,
              },
              {
                value: "motion",
                label: t("tab.motion"),
                icon: "sparkles",
                content: <MotionTab settings={settings} onChange={changeSettings} />,
              },
              {
                value: "session",
                label: t("tab.session"),
                icon: "clock",
                content: (
                  <SessionTab
                    settings={settings}
                    language={language}
                    player={lookup.status === "found" ? lookup.profile : null}
                    onChange={changeSettings}
                    onLanguage={(next) => updateBuilder((state) => ({ ...state, language: next }))}
                    onLoad={loadLink}
                  />
                ),
              },
            ]}
          />
          <div className={styles.footer}>
            <LinkPanel href={href} size={size} />
            <div className={styles.actions}>
              <button type="button" onClick={() => replaceLook(DEFAULT_SETTINGS, null)} className={styles.reset}>
                <Icon name="refresh" size={14} />
                {t("look.reset")}
              </button>
              {canUndo ? (
                <button type="button" onClick={undoLook} className={cx(styles.reset, styles.undo)}>
                  <Icon name="undo" size={14} />
                  {t("look.undo")}
                </button>
              ) : null}
            </div>
          </div>
        </aside>

        <div className={styles.stage}>
          <Stage
            view={trying ? buildView(preview.snapshot, tried, preview.session) : view}
            settings={tried}
            text={text}
            flash={flash}
            outcome={outcome}
            live={lookup.status === "found"}
            trying={trying}
            stage={stage}
            onStage={changeStage}
            onSize={measured}
            onTrial={play}
          />
        </div>
      </div>
      <Panel title={t("obs.title")} icon="sliders" className={styles.guide}>
        <ObsGuide />
      </Panel>
    </div>
  );
};

export default Builder;
