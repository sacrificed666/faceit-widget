"use client";

import { useEffect, useRef } from "react";

import { photoStyle } from "@/features/builder/model/photos";
import { MAP_SCENES, type MapScene } from "@/features/builder/model/stage";
import FitPreview from "@/features/builder/ui/FitPreview/FitPreview";
import SceneArt from "@/features/builder/ui/Scene/Scene";
import type { Size } from "@/features/builder/ui/Stage/Stage";
import { mapName } from "@/features/widget/model/maps";
import { OVERLAY_PADDING } from "@/features/widget/model/settings";
import type { WidgetText } from "@/features/widget/model/text";
import { useI18n } from "@/shared/i18n/useI18n";
import Picker from "@/shared/ui/Picker/Picker";

import type { TeamSettings, TeamView } from "../../model/team";
import TeamWidget from "../TeamWidget/TeamWidget";

import styles from "./TeamStage.module.scss";

interface TeamStageProps {
  view: TeamView;
  team: TeamSettings;
  text: WidgetText;
  scene: MapScene;
  live: boolean;
  onScene: (scene: MapScene) => void;
  onSize: (size: Size) => void;
}

// The team widget on a map, shrunk to the room, and its real size for OBS
const TeamStage = ({ view, team, text, scene, live, onScene, onSize }: TeamStageProps) => {
  const { t } = useI18n();
  const measurer = useRef<HTMLDivElement>(null);

  // Measures a still copy of the widget at its real size
  useEffect(() => {
    const natural = measurer.current;
    if (!natural) return;
    // The size of the browser source with the room around the widget
    const measure = () =>
      onSize({
        width: Math.ceil(natural.offsetWidth) + 2 * OVERLAY_PADDING,
        height: Math.ceil(natural.offsetHeight) + 2 * OVERLAY_PADDING,
      });
    const observer = new ResizeObserver(measure);
    observer.observe(natural);
    return () => observer.disconnect();
  }, [onSize]);

  return (
    <section aria-label={t("preview.title")} className={styles.stage}>
      <div className={styles.toolbar}>
        <Picker<MapScene>
          label={t("stage.scene")}
          hideLabel
          value={scene}
          options={MAP_SCENES.map((entry) => ({
            value: entry,
            label: mapName(`de_${entry}`),
            mark: <span aria-hidden="true" style={photoStyle(entry, "thumb")} className={styles.swatch} />,
          }))}
          onChange={onScene}
          className={styles.scenes}
        />
        <span className={live ? styles.live : styles.sample}>{t(live ? "preview.live" : "preview.sample")}</span>
      </div>
      <div className={styles.room}>
        <SceneArt map={scene} />
        <FitPreview className={styles.fit}>
          <TeamWidget view={view} team={{ ...team, look: { ...team.look, scale: 100 } }} text={text} />
        </FitPreview>
      </div>
      <div ref={measurer} aria-hidden="true" inert className={styles.measure}>
        <TeamWidget view={view} team={{ ...team, look: { ...team.look, entrance: "none" } }} text={text} />
      </div>
    </section>
  );
};

export default TeamStage;
