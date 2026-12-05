"use client";

import type { CSSProperties } from "react";

import {
  ACCENTS,
  ALIGNS,
  BORDERS,
  DENSITIES,
  FIGURES,
  FILLS,
  FONTS,
  hasEffect,
  MARKS,
  METERS,
  PATTERNS,
  RADIUS,
  SCALE,
  SHADOWS,
  SHAPES,
  toggleEffect,
  type Align,
  type Border,
  type Density,
  type Figure,
  type Fill,
  type Font,
  type Mark,
  type Meter,
  type Pattern,
  type Shadow,
  type Shape,
  type Theme,
  type WidgetSettings,
} from "@/features/widget/model/settings";
import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";
import { cx } from "@/shared/lib/cx";
import ColorField from "@/shared/ui/ColorField/ColorField";
import Icon from "@/shared/ui/Icon/Icon";
import Picker from "@/shared/ui/Picker/Picker";
import RangeField from "@/shared/ui/RangeField/RangeField";
import SegmentedControl from "@/shared/ui/SegmentedControl/SegmentedControl";
import Switch from "@/shared/ui/Switch/Switch";

import { applyKit, type KitId } from "../../model/kits";
import KitField from "../KitField/KitField";

import styles from "./StyleTab.module.scss";

interface StyleTabProps {
  settings: WidgetSettings;
  level: number;
  onChange: (change: Partial<WidgetSettings>) => void;
}

// The names of the choices of the tab
const FILL_NAMES: Readonly<Record<Fill, MessageKey>> = {
  gradient: "style.fill.gradient",
  solid: "style.fill.solid",
  tinted: "style.fill.tinted",
  glass: "style.fill.glass",
  none: "style.fill.none",
};
const PATTERN_NAMES: Readonly<Record<Pattern, MessageKey>> = {
  none: "style.pattern.none",
  dots: "style.pattern.dots",
  grid: "style.pattern.grid",
  lines: "style.pattern.lines",
  stripes: "style.pattern.stripes",
  carbon: "style.pattern.carbon",
};
const BORDER_NAMES: Readonly<Record<Border, MessageKey>> = {
  none: "look.border.none",
  subtle: "look.border.subtle",
  accent: "look.border.accent",
  side: "look.border.side",
  top: "look.border.top",
};
const SHADOW_NAMES: Readonly<Record<Shadow, MessageKey>> = {
  none: "style.shadow.none",
  soft: "style.shadow.soft",
  deep: "style.shadow.deep",
  glow: "style.shadow.glow",
  hard: "style.shadow.hard",
};
const DENSITY_NAMES: Readonly<Record<Density, MessageKey>> = {
  compact: "style.density.compact",
  normal: "style.density.normal",
  roomy: "style.density.roomy",
};
const SHAPE_NAMES: Readonly<Record<Shape, MessageKey>> = {
  circle: "style.shape.circle",
  rounded: "style.shape.rounded",
  square: "style.shape.square",
};
const MARK_NAMES: Readonly<Record<Mark, MessageKey>> = {
  ring: "style.mark.ring",
  plate: "style.mark.plate",
  solid: "style.mark.solid",
};
const METER_NAMES: Readonly<Record<Meter, MessageKey>> = { bar: "style.meter.bar", steps: "style.meter.steps" };
const FIGURE_NAMES: Readonly<Record<Figure, MessageKey>> = {
  normal: "style.figure.normal",
  large: "style.figure.large",
  huge: "style.figure.huge",
};
const ALIGN_NAMES: Readonly<Record<Align, MessageKey>> = {
  left: "type.align.left",
  center: "type.align.center",
  right: "type.align.right",
};
const ACCENT_NAMES: Readonly<Record<(typeof ACCENTS)[number], MessageKey>> = {
  level: "look.accent.level",
  ff5500: "look.accent.ff5500",
  ef4444: "look.accent.ef4444",
  f5b400: "look.accent.f5b400",
  "22c55e": "look.accent.22c55e",
  "22c3e6": "look.accent.22c3e6",
  "8b5cf6": "look.accent.8b5cf6",
  f5f5f3: "look.accent.f5f5f3",
};

// Each typeface with its name and the CSS variable that draws it
const FONT_FACES: Readonly<Record<Font, { name: string; family: string }>> = {
  montserrat: { name: "Montserrat", family: "var(--font-montserrat)" },
  golos: { name: "Golos", family: "var(--font-golos)" },
  rubik: { name: "Rubik", family: "var(--font-rubik)" },
  unbounded: { name: "Unbounded", family: "var(--font-unbounded)" },
  oswald: { name: "Oswald", family: "var(--font-oswald)" },
  exo: { name: "Exo 2", family: "var(--font-exo)" },
  play: { name: "Play", family: "var(--font-play)" },
  tektur: { name: "Tektur", family: "var(--font-tektur)" },
  jura: { name: "Jura", family: "var(--font-jura)" },
  russo: { name: "Russo One", family: "var(--font-russo)" },
  pixel: { name: "Pixel", family: "var(--font-pixel)" },
};

// The colours of the theme behind the automatic choices
const THEME_COLOURS: Readonly<Record<Theme, { surface: string; ink: string; good: string; bad: string }>> = {
  dark: { surface: "0f1011", ink: "f5f5f3", good: "4ade80", bad: "f87171" },
  light: { surface: "fcfcfb", ink: "111110", good: "0b7a0b", bad: "b42323" },
};

// How each pattern looks on a small swatch in the list
const PATTERN_SWATCH: Readonly<Record<Pattern, string>> = {
  none: "none",
  dots: "radial-gradient(currentcolor 1px, transparent 1.5px) 0 0 / 5px 5px",
  grid: "linear-gradient(currentcolor 1px, transparent 1px) 0 0 / 6px 6px, linear-gradient(90deg, currentcolor 1px, transparent 1px) 0 0 / 6px 6px",
  lines: "repeating-linear-gradient(180deg, currentcolor 0 1px, transparent 1px 3px)",
  stripes: "repeating-linear-gradient(135deg, currentcolor 0 3px, transparent 3px 6px)",
  carbon:
    "repeating-linear-gradient(45deg, currentcolor 0 1px, transparent 1px 4px), repeating-linear-gradient(-45deg, currentcolor 0 1px, transparent 1px 4px)",
};

// The colour a swatch paints: the level colours as a ring, or its own
const swatchStyle = (accent: string): CSSProperties =>
  accent === "level"
    ? { background: "conic-gradient(#eeeeee, #1ce400, #ffc800, #ff6309, #fe1f00, #eeeeee)" }
    : { background: `#${accent}` };

// How the widget looks: a kit, its surface, colours, shapes and type
const StyleTab = ({ settings, level, onChange }: StyleTabProps) => {
  const { t, format } = useI18n();
  const custom = !(ACCENTS as readonly string[]).includes(settings.accent);
  const colours = THEME_COLOURS[settings.theme];
  return (
    <>
      <section className={styles.group}>
        <KitField settings={settings} level={level} onPick={(kit: KitId) => onChange(applyKit(settings, kit))} />
        <p className={styles.hint}>{t("kits.hint")}</p>
      </section>

      <section className={styles.group}>
        <h3 className={styles.heading}>{t("style.surface")}</h3>
        <SegmentedControl<Theme>
          label={t("look.theme")}
          inline
          size="sm"
          value={settings.theme}
          options={[
            { value: "dark", label: t("look.theme.dark"), icon: "moon" },
            { value: "light", label: t("look.theme.light"), icon: "sun" },
          ]}
          onChange={(theme) => onChange({ theme })}
        />
        <SegmentedControl<Fill>
          label={t("style.fill")}
          fill
          size="sm"
          value={settings.fill}
          options={FILLS.map((fill) => ({ value: fill, label: t(FILL_NAMES[fill]) }))}
          onChange={(fill) => onChange({ fill })}
        />
        {settings.fill === "none" ? null : (
          <RangeField
            label={t("look.opacity")}
            value={settings.opacity}
            min={0}
            max={100}
            step={5}
            written={format.percent(settings.opacity, 0)}
            hint={t("look.opacity.hint")}
            onChange={(opacity) => onChange({ opacity })}
          />
        )}
        <Picker<Pattern>
          label={t("style.pattern")}
          inline
          value={settings.pattern}
          options={PATTERNS.map((pattern) => ({
            value: pattern,
            label: t(PATTERN_NAMES[pattern]),
            mark: (
              <span aria-hidden="true" className={styles.pattern} style={{ background: PATTERN_SWATCH[pattern] }} />
            ),
          }))}
          onChange={(pattern) => onChange({ pattern })}
        />
        <Picker<Border>
          label={t("look.border")}
          inline
          value={settings.border}
          options={BORDERS.map((border) => ({
            value: border,
            label: t(BORDER_NAMES[border]),
            mark: <span aria-hidden="true" className={cx(styles.edge, styles[`edge-${border}`])} />,
          }))}
          onChange={(border) => onChange({ border })}
        />
        <Picker<Shadow>
          label={t("style.shadow")}
          inline
          value={settings.shadow}
          options={SHADOWS.map((shadow) => ({
            value: shadow,
            label: t(SHADOW_NAMES[shadow]),
            mark: <span aria-hidden="true" className={cx(styles.edge, styles[`shadow-${shadow}`])} />,
          }))}
          onChange={(shadow) => onChange({ shadow })}
        />
        <RangeField
          label={t("style.radius")}
          value={settings.radius}
          min={RADIUS.min}
          max={RADIUS.max}
          step={RADIUS.step}
          written={`${String(settings.radius)} px`}
          onChange={(radius) => onChange({ radius })}
        />
        <SegmentedControl<Density>
          label={t("style.density")}
          inline
          size="sm"
          value={settings.density}
          options={DENSITIES.map((density) => ({ value: density, label: t(DENSITY_NAMES[density]) }))}
          onChange={(density) => onChange({ density })}
        />
        <Switch
          label={t("effects.lines")}
          hint={t("effects.lines.hint")}
          checked={hasEffect(settings, "lines")}
          onChange={(on) => onChange({ effects: toggleEffect(settings, "lines", on) })}
        />
      </section>

      <section className={styles.group}>
        <h3 className={styles.heading}>{t("style.colours")}</h3>
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>{t("look.accent")}</legend>
          <div className={styles.swatches}>
            {ACCENTS.map((accent) => (
              <label key={accent} className={styles.swatch} title={t(ACCENT_NAMES[accent])}>
                <input
                  type="radio"
                  name="accent"
                  value={accent}
                  checked={settings.accent === accent}
                  onChange={() => onChange({ accent })}
                  className={styles.input}
                />
                <span className={styles.paint} style={swatchStyle(accent)}>
                  <Icon name="check" size={16} strokeWidth={3} className={styles.tick} />
                </span>
                <span className="visually-hidden">{t(ACCENT_NAMES[accent])}</span>
              </label>
            ))}
            <label className={styles.swatch} title={t("look.accent.custom")}>
              <input
                type="color"
                value={custom ? `#${settings.accent}` : "#ff5500"}
                onChange={(event) => onChange({ accent: event.currentTarget.value.slice(1).toLowerCase() })}
                aria-label={t("look.accent.custom")}
                className={styles.input}
              />
              <span
                className={cx(styles.paint, styles.custom, custom && styles.chosen)}
                style={custom ? { background: `#${settings.accent}` } : undefined}
              >
                <Icon name={custom ? "check" : "droplet"} size={16} strokeWidth={custom ? 3 : 1.8} />
              </span>
            </label>
          </div>
          <p className={styles.hint}>{t("look.accent.hint")}</p>
        </fieldset>
        <div className={styles.colours}>
          <ColorField
            label={t("style.surfaceColour")}
            value={settings.surface}
            fallback={colours.surface}
            autoLabel={t("style.auto")}
            onChange={(surface) => onChange({ surface })}
          />
          <ColorField
            label={t("style.inkColour")}
            value={settings.ink}
            fallback={colours.ink}
            autoLabel={t("style.auto")}
            onChange={(ink) => onChange({ ink })}
          />
          <ColorField
            label={t("style.goodColour")}
            value={settings.good}
            fallback={colours.good}
            autoLabel={t("style.auto")}
            onChange={(good) => onChange({ good })}
          />
          <ColorField
            label={t("style.badColour")}
            value={settings.bad}
            fallback={colours.bad}
            autoLabel={t("style.auto")}
            onChange={(bad) => onChange({ bad })}
          />
        </div>
        <Switch
          label={t("effects.tint")}
          hint={t("effects.tint.hint")}
          checked={hasEffect(settings, "tint")}
          onChange={(on) => onChange({ effects: toggleEffect(settings, "tint", on) })}
        />
      </section>

      <section className={styles.group}>
        <h3 className={styles.heading}>{t("style.shapes")}</h3>
        <SegmentedControl<Shape>
          label={t("style.shape")}
          inline
          size="sm"
          value={settings.shape}
          options={SHAPES.map((shape) => ({ value: shape, label: t(SHAPE_NAMES[shape]) }))}
          onChange={(shape) => onChange({ shape })}
        />
        <SegmentedControl<Mark>
          label={t("style.mark")}
          inline
          size="sm"
          value={settings.mark}
          options={MARKS.map((mark) => ({ value: mark, label: t(MARK_NAMES[mark]) }))}
          onChange={(mark) => onChange({ mark })}
        />
        <SegmentedControl<Meter>
          label={t("style.meter")}
          inline
          size="sm"
          value={settings.meter}
          options={METERS.map((meter) => ({ value: meter, label: t(METER_NAMES[meter]) }))}
          onChange={(meter) => onChange({ meter })}
        />
        <SegmentedControl<Figure>
          label={t("style.figure")}
          inline
          size="sm"
          value={settings.figure}
          options={FIGURES.map((figure) => ({ value: figure, label: t(FIGURE_NAMES[figure]) }))}
          onChange={(figure) => onChange({ figure })}
        />
      </section>

      <section className={styles.group}>
        <h3 className={styles.heading}>{t("type.title")}</h3>
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>{t("type.font")}</legend>
          <div className={styles.fonts}>
            {FONTS.map((font) => (
              <label key={font} className={styles.font}>
                <input
                  type="radio"
                  name="font"
                  value={font}
                  checked={settings.font === font}
                  onChange={() => onChange({ font })}
                  className={styles.input}
                />
                <span aria-hidden="true" className={styles.sample} style={{ fontFamily: FONT_FACES[font].family }}>
                  2145
                </span>
                <span className={styles.fontName}>{FONT_FACES[font].name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Switch
          label={t("effects.caps")}
          hint={t("effects.caps.hint")}
          checked={hasEffect(settings, "caps")}
          onChange={(on) => onChange({ effects: toggleEffect(settings, "caps", on) })}
        />
        <RangeField
          label={t("type.size")}
          value={settings.scale}
          min={SCALE.min}
          max={SCALE.max}
          step={SCALE.step}
          written={format.percent(settings.scale, 0)}
          hint={t("type.size.hint")}
          onChange={(scale) => onChange({ scale })}
        />
        <div className={styles.fieldset}>
          <SegmentedControl<Align>
            label={t("type.align")}
            inline
            size="sm"
            value={settings.align}
            options={ALIGNS.map((align) => ({ value: align, label: t(ALIGN_NAMES[align]) }))}
            onChange={(align) => onChange({ align })}
          />
          <p className={styles.hint}>{t("type.align.hint")}</p>
        </div>
      </section>
    </>
  );
};

export default StyleTab;
