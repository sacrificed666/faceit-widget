import { cx } from "@/shared/lib/cx";

import { photoStyle } from "../../model/photos";
import type { MapScene } from "../../model/stage";

import styles from "./Scene.module.scss";

interface SceneProps {
  map: MapScene;
  className?: string;
}

// A real picture of the map from the wiki, a little soft behind the widget
const Scene = ({ map, className }: SceneProps) => (
  <div aria-hidden="true" style={photoStyle(map, "stage")} className={cx(styles.scene, className)} />
);

export default Scene;
