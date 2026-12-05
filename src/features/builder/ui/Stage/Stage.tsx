"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";

import { mapName } from "@/features/widget/model/maps";
import type { MatchResult } from "@/features/widget/model/result";
import { OVERLAY_PADDING, type WidgetSettings } from "@/features/widget/model/settings";
import type { WidgetText } from "@/features/widget/model/text";
import type { WidgetView } from "@/features/widget/model/view";
import Widget, { type Flash } from "@/features/widget/ui/Widget/Widget";
import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";
import { cx } from "@/shared/lib/cx";
import Icon from "@/shared/ui/Icon/Icon";
import IconButton from "@/shared/ui/IconButton/IconButton";
import Picker from "@/shared/ui/Picker/Picker";
import SegmentedControl from "@/shared/ui/SegmentedControl/SegmentedControl";

import { photoStyle } from "../../model/photos";
import { PRESET_NAMES, type PresetId } from "../../model/presets";
import {
  CANVAS,
  CANVAS_MARGIN,
  isMapScene,
  PLACES,
  SCENES,
  ZOOMS,
  type MapScene,
  type Place,
  type Scene,
  type StageState,
  type View,
  type Zoom,
} from "../../model/stage";
import Hud from "../Hud/Hud";
import SceneArt from "../Scene/Scene";

import styles from "./Stage.module.scss";

export interface Size {
  width: number;
  height: number;
}

// The names of the scenes that are not maps
const PLAIN_NAMES: Readonly<Record<Exclude<Scene, MapScene>, MessageKey>> = {
  studio: "stage.scene.studio",
  daylight: "stage.scene.daylight",
  green: "stage.scene.green",
  clear: "stage.scene.clear",
  own: "stage.scene.own",
};

// The name of each place on the screen
const PLACE_NAMES: Readonly<Record<Place, MessageKey>> = {
  "top-left": "stage.place.top-left",
  top: "stage.place.top",
  "top-right": "stage.place.top-right",
  left: "stage.place.left",
  right: "stage.place.right",
  "bottom-left": "stage.place.bottom-left",
  bottom: "stage.place.bottom",
  "bottom-right": "stage.place.bottom-right",
};

interface StageProps {
  view: WidgetView;
  settings: WidgetSettings;
  text: WidgetText;
  flash: Flash;
  outcome?: MatchResult | null;
  live: boolean;
  trying?: PresetId | null;
  stage: StageState;
  onStage: (change: Partial<StageState>) => void;
  onSize: (size: Size) => void;
  onTrial: (result: "win" | "loss" | null) => void;
}

// How many device pixels a frame spans before its pictures need their wide sizes
const SHARP_FRAME = 1100;

// The first picture among dropped or pasted files
const pictureOf = (files: FileList | null | undefined): File | null =>
  [...(files ?? [])].find((file) => file.type.startsWith("image/")) ?? null;

// The widest figures a stream may reach, so the source never cuts them
const widest = (view: WidgetView): WidgetView => ({
  ...view,
  session: view.session ? { ...view.session, change: -888, wins: 88, losses: 88, rankChange: -888 } : null,
  goal: view.goal ? { ...view.goal, left: view.goal.target, reached: false } : null,
  ranking: view.ranking === null ? null : 888_888,
  countryRanking: view.countryRanking === null ? null : 88_888,
});

// The name of a scene: a map by its own name, the rest in the page language
const useSceneName = () => {
  const { t } = useI18n();
  return (scene: Scene) => (isMapScene(scene) ? mapName(`de_${scene}`) : t(PLAIN_NAMES[scene]));
};

// What lies behind the widget: a map, a plain backdrop or a screenshot
const Backdrop = ({ scene, image }: { scene: Scene; image: string | null }) => {
  if (isMapScene(scene)) return <SceneArt map={scene} />;
  if (scene === "own" && image) {
    return <div aria-hidden="true" className={styles.picture} style={{ backgroundImage: `url(${image})` }} />;
  }
  return <div aria-hidden="true" className={cx(styles.plain, styles[`plain-${scene}`])} />;
};

// The widget at its real size on a scene: on a whole stream frame or close up
const Stage = ({
  view,
  settings,
  text,
  flash,
  outcome = null,
  live,
  trying = null,
  stage,
  onStage,
  onSize,
  onTrial,
}: StageProps) => {
  const { t } = useI18n();
  const sceneName = useSceneName();
  const [fit, setFit] = useState(1);
  const [frameWidth, setFrameWidth] = useState(0);
  const [sharp, setSharp] = useState(false);
  const [entrance, setEntrance] = useState(0);
  const [image, setImage] = useState<string | null>(null);
  const [refused, setRefused] = useState(false);
  const room = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const measurer = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const screen = stage.view === "screen";
  const zoomedPast = !screen && stage.zoom !== "fit" && Number(stage.zoom) / 100 > fit;
  const factor = screen
    ? Math.max(frameWidth, 1) / CANVAS.width
    : stage.zoom === "fit"
      ? fit
      : Number(stage.zoom) / 100;

  // Measures the widget at its real size, the frame and the zoom that fits the room
  useEffect(() => {
    const area = room.current;
    const natural = measurer.current;
    if (!area || !natural) return;
    // The real size for OBS, the width of the frame and the zoom that fits
    const measure = () => {
      const width = natural.offsetWidth;
      const height = natural.offsetHeight;
      if (screen && frame.current) {
        setFrameWidth(frame.current.clientWidth);
        setSharp(frame.current.clientWidth * window.devicePixelRatio > SHARP_FRAME);
      }
      const across = (area.clientWidth - 4 * OVERLAY_PADDING) / Math.max(width, 1);
      const down = (area.clientHeight - 4 * OVERLAY_PADDING) / Math.max(height, 1);
      setFit(Math.max(Math.min(1, across, down > 0 ? down : 1), 0.2));
      onSize({ width: Math.ceil(width) + 2 * OVERLAY_PADDING, height: Math.ceil(height) + 2 * OVERLAY_PADDING });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    observer.observe(natural);
    if (screen && frame.current) observer.observe(frame.current);
    return () => observer.disconnect();
  }, [onSize, screen]);

  // A screenshot pasted anywhere on the page becomes the backdrop
  useEffect(() => {
    // Takes the first picture of a paste
    const onPaste = (event: ClipboardEvent) => {
      const picture = pictureOf(event.clipboardData?.files);
      if (!picture) return;
      setRefused(false);
      setImage(URL.createObjectURL(picture));
      onStage({ scene: "own" });
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [onStage]);

  // Lets the browser forget a screenshot once another takes its place
  useEffect(
    () => () => {
      if (image) URL.revokeObjectURL(image);
    },
    [image],
  );

  // Shows a screenshot as the backdrop, or says that only a picture can be one
  const showPicture = (picture: File | null) => {
    setRefused(!picture);
    if (!picture) return;
    setImage(URL.createObjectURL(picture));
    onStage({ scene: "own" });
  };

  // Picks a scene; the own screenshot asks for a file when there is none yet
  const pickScene = (scene: Scene) => {
    onStage({ scene });
    if (scene === "own" && !image) file.current?.click();
  };

  // Takes a screenshot dropped on the stage; any other file must not open in the tab
  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    if (event.dataTransfer.files.length === 0) return;
    event.preventDefault();
    showPicture(pictureOf(event.dataTransfer.files));
  };

  const widget = (
    <div className={styles.holder}>
      <Widget
        key={`${settings.layout}-${String(entrance)}`}
        view={view}
        settings={{ ...settings, scale: settings.scale * factor }}
        text={text}
        flash={flash}
        result={outcome}
      />
    </div>
  );

  return (
    <section aria-label={t("preview.title")} className={styles.stageBlock}>
      <div className={styles.toolbar}>
        <SegmentedControl<View>
          label={t("stage.view")}
          hideLabel
          size="sm"
          value={stage.view}
          options={[
            { value: "screen", label: t("stage.view.screen"), icon: "monitor" },
            { value: "close", label: t("stage.view.close"), icon: "zoom" },
          ]}
          onChange={(next) => onStage({ view: next })}
        />
        <Picker<Scene>
          label={t("stage.scene")}
          hideLabel
          value={stage.scene}
          options={SCENES.map((scene) => ({
            value: scene,
            label: sceneName(scene),
            mark: isMapScene(scene) ? (
              <span aria-hidden="true" style={photoStyle(scene, "thumb")} className={cx(styles.swatch, styles.photo)} />
            ) : (
              <span aria-hidden="true" className={cx(styles.swatch, styles[`swatch-${scene}`])} />
            ),
          }))}
          onChange={pickScene}
          className={styles.scenes}
        />
        {screen ? (
          <Picker<Place>
            label={t("stage.place")}
            hideLabel
            value={stage.place}
            options={PLACES.map((place) => ({
              value: place,
              label: t(PLACE_NAMES[place]),
              mark: (
                <span aria-hidden="true" className={styles.where}>
                  <span className={cx(styles.dot, styles[`dot-${place}`])} />
                </span>
              ),
            }))}
            onChange={(place) => onStage({ place })}
            className={styles.places}
          />
        ) : (
          <SegmentedControl<Zoom>
            label={t("stage.zoom")}
            hideLabel
            size="sm"
            value={stage.zoom}
            options={ZOOMS.map((entry) => ({ value: entry, label: entry === "fit" ? t("stage.fit") : `${entry}%` }))}
            onChange={(zoom) => onStage({ zoom })}
          />
        )}
        <span className={styles.extras}>
          {screen && stage.scene !== "own" ? (
            <button
              type="button"
              aria-pressed={stage.hud}
              onClick={() => onStage({ hud: !stage.hud })}
              className={cx(styles.tool, stage.hud && styles.on)}
            >
              <Icon name="crosshair" size={14} />
              {t("stage.hud")}
            </button>
          ) : null}
          <IconButton
            icon="refresh"
            size="small"
            iconSize={15}
            label={t("stage.replay")}
            onClick={() => setEntrance((count) => count + 1)}
          />
        </span>
      </div>

      <div
        ref={room}
        onDragOver={(event) => {
          if (event.dataTransfer.types.includes("Files")) event.preventDefault();
        }}
        onDrop={onDrop}
        className={cx(styles.viewport, screen ? styles.screenView : styles.closeView)}
      >
        {screen ? (
          <div ref={frame} className={styles.screen}>
            <Backdrop scene={stage.scene} image={image} />
            {stage.hud && stage.scene !== "own" ? (
              <Hud map={isMapScene(stage.scene) ? stage.scene : undefined} sharp={sharp} />
            ) : null}
            <div
              className={cx(styles.slot, styles[`slot-${stage.place}`])}
              style={{ "--margin": `${String(CANVAS_MARGIN * factor)}px` }}
            >
              {widget}
            </div>
          </div>
        ) : (
          <div className={styles.close}>
            <Backdrop scene={stage.scene} image={image} />
            <div
              tabIndex={zoomedPast ? 0 : undefined}
              aria-label={zoomedPast ? t("stage.view.close") : undefined}
              role={zoomedPast ? "group" : undefined}
              className={cx(styles.place, styles[settings.align])}
            >
              {widget}
            </div>
          </div>
        )}
        {stage.scene === "own" && !image ? (
          <div className={styles.drop}>
            <Icon name="image" size={28} />
            <p>{t("stage.own.hint")}</p>
            <button type="button" onClick={() => file.current?.click()} className={styles.tool}>
              {t("stage.own.choose")}
            </button>
          </div>
        ) : null}
        <input
          ref={file}
          type="file"
          accept="image/*"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            if (event.currentTarget.files?.length) showPicture(pictureOf(event.currentTarget.files));
          }}
          className={styles.file}
        />
      </div>

      <div ref={measurer} aria-hidden="true" inert className={styles.measure}>
        <Widget
          view={widest(view)}
          settings={{ ...settings, entrance: "none", effects: settings.effects.filter((effect) => effect !== "count") }}
          text={text}
        />
      </div>

      <fieldset className={styles.trial}>
        <legend className={styles.trialLabel}>{t("preview.simulate")}</legend>
        <button type="button" onClick={() => onTrial("win")} className={cx(styles.tool, styles.win)}>
          <Icon name="arrowUp" size={14} />
          {t("preview.addWin")}
        </button>
        <button type="button" onClick={() => onTrial("loss")} className={cx(styles.tool, styles.loss)}>
          <Icon name="arrowDown" size={14} />
          {t("preview.addLoss")}
        </button>
        <button type="button" onClick={() => onTrial(null)} className={styles.tool}>
          <Icon name="refresh" size={14} />
          {t("preview.startOver")}
        </button>
        {trying ? (
          <span className={styles.trying}>
            <Icon name="eye" size={14} />
            {t("presets.trying", { name: t(PRESET_NAMES[trying]) })}
          </span>
        ) : (
          <span className={live ? styles.live : styles.sample}>{t(live ? "preview.live" : "preview.sample")}</span>
        )}
        <span className={styles.note}>{t("preview.sessionNote")}</span>
        <output className={styles.refused}>{refused ? t("preview.notPicture") : ""}</output>
      </fieldset>
    </section>
  );
};

export default Stage;
