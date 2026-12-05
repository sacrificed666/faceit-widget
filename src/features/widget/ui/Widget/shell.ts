import type { CSSProperties } from "react";

import { cx } from "@/shared/lib/cx";

import {
  accentOf,
  channels,
  hasEffect,
  type Density,
  type Figure,
  type Shape,
  type WidgetSettings,
} from "../../model/settings";

import styles from "./Widget.module.scss";

// Below this background opacity the words get a shadow to stay readable
const THIN_OPACITY = 40;

// How much room each density gives, as a share of the normal spacing
const SPACE: Readonly<Record<Density, number>> = { compact: 0.72, normal: 1, roomy: 1.3 };

// How large the ELO figure is drawn, as a share of its normal size
const FIGURE: Readonly<Record<Figure, number>> = { normal: 1, large: 1.22, huge: 1.5 };

// The corners of the avatar for each shape
const SHAPE: Readonly<Record<Shape, string>> = { circle: "50%", rounded: "26%", square: "8%" };

// The colours and sizes of a widget as CSS variables, its accent by a level
export const shellStyle = (level: number, settings: WidgetSettings): CSSProperties => ({
  "--accent": accentOf(settings, level),
  "--opacity": settings.fill === "none" ? 0 : settings.opacity / 100,
  "--scale": settings.scale / 100,
  "--radius": `${String(settings.radius / 16)}em`,
  "--w-space": SPACE[settings.density],
  "--w-figure": FIGURE[settings.figure],
  "--w-shape": SHAPE[settings.shape],
  ...(settings.surface === "auto" ? {} : { "--w-rgb": channels(settings.surface) }),
  ...(settings.ink === "auto" ? {} : { "--w-ink": `#${settings.ink}` }),
  ...(settings.good === "auto" ? {} : { "--w-good": `#${settings.good}` }),
  ...(settings.bad === "auto" ? {} : { "--w-bad": `#${settings.bad}` }),
});

// A widget panel's classes: theme, fill, pattern, edge, shadow, type, motion
export const shellClass = (settings: WidgetSettings, ...extra: Array<string | false | null | undefined>): string =>
  cx(
    styles.widget,
    styles[settings.theme],
    styles[`fill-${settings.fill}`],
    styles[`pattern-${settings.pattern}`],
    styles[`border-${settings.border}`],
    styles[`shadow-${settings.shadow}`],
    styles[`font-${settings.font}`],
    styles[`enter-${settings.entrance}`],
    hasEffect(settings, "caps") && styles.caps,
    hasEffect(settings, "lines") && styles.lines,
    (settings.fill === "none" || settings.opacity < THIN_OPACITY) && styles.thin,
    ...extra,
  );
