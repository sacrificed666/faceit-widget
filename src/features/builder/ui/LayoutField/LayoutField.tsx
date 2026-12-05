"use client";

import { useId, type ReactNode } from "react";

import { LAYOUTS, type Layout } from "@/features/widget/model/settings";
import type { MessageKey } from "@/shared/i18n/translate";
import { useI18n } from "@/shared/i18n/useI18n";

import styles from "./LayoutField.module.scss";

// The name of each layout
const LAYOUT_NAMES: Readonly<Record<Layout, MessageKey>> = {
  card: "layout.card",
  column: "layout.column",
  tile: "layout.tile",
  bar: "layout.bar",
  badge: "layout.badge",
  pill: "layout.pill",
  chips: "layout.chips",
  line: "layout.line",
};

// A small drawing of each layout: its panel, its mark and its lines of text
const PICTURES: Readonly<Record<Layout, ReactNode>> = {
  card: (
    <>
      <rect x="6" y="5" width="44" height="30" rx="5" className={styles.panel} />
      <circle cx="14" cy="13" r="4" className={styles.mark} />
      <path d="M21 11 h12 M21 16 h18 M10 23 h36 M10 29 h8 M22 29 h8 M34 29 h8" />
    </>
  ),
  column: (
    <>
      <rect x="18" y="2" width="20" height="36" rx="4" className={styles.panel} />
      <circle cx="28" cy="10" r="4" className={styles.mark} />
      <path d="M22 18 h12 M23 23 h10 M22 29 h5 M29 29 h5 M22 33 h5 M29 33 h5" />
    </>
  ),
  tile: (
    <>
      <rect x="14" y="5" width="28" height="30" rx="5" className={styles.panel} />
      <circle cx="21" cy="12" r="4" className={styles.mark} />
      <path d="M19 21 h12 M19 26 h18 M19 31 h8" />
    </>
  ),
  bar: (
    <>
      <rect x="2" y="14" width="52" height="12" rx="3" className={styles.panel} />
      <circle cx="8" cy="20" r="3" className={styles.mark} />
      <path d="M14 20 h8 M26 20 h6 M36 20 h6 M46 20 h4" />
    </>
  ),
  badge: (
    <>
      <rect x="10" y="12" width="36" height="16" rx="4" className={styles.panel} />
      <circle cx="18" cy="20" r="4" className={styles.mark} />
      <path d="M25 17 h14 M25 23 h10" />
    </>
  ),
  pill: (
    <>
      <rect x="8" y="13" width="40" height="14" rx="7" className={styles.panel} />
      <circle cx="15" cy="20" r="4" className={styles.mark} />
      <path d="M22 20 h10 M36 20 h7" />
    </>
  ),
  chips: (
    <>
      <rect x="2" y="9" width="20" height="10" rx="4" className={styles.panel} />
      <rect x="24" y="9" width="14" height="10" rx="4" className={styles.panel} />
      <rect x="40" y="9" width="14" height="10" rx="4" className={styles.panel} />
      <rect x="2" y="22" width="52" height="8" rx="4" className={styles.panel} />
      <circle cx="7" cy="14" r="2.5" className={styles.mark} />
    </>
  ),
  line: (
    <>
      <circle cx="6" cy="20" r="3" className={styles.mark} />
      <path d="M12 20 h10 M26 20 h8 M38 20 h6 M48 20 h6" />
    </>
  ),
};

interface LayoutFieldProps {
  value: Layout;
  onChange: (layout: Layout) => void;
}

// The layouts as small drawings with their names, four to a row
const LayoutField = ({ value, onChange }: LayoutFieldProps) => {
  const { t } = useI18n();
  const name = useId();
  return (
    <fieldset className={styles.field}>
      <legend className={styles.legend}>{t("layout.title")}</legend>
      <div className={styles.grid}>
        {LAYOUTS.map((layout) => (
          <label key={layout} className={styles.option}>
            <input
              type="radio"
              name={name}
              value={layout}
              checked={layout === value}
              onChange={() => onChange(layout)}
              className={styles.input}
            />
            <svg viewBox="0 0 56 40" aria-hidden="true" focusable="false" className={styles.picture}>
              {PICTURES[layout]}
            </svg>
            <span className={styles.name}>{t(LAYOUT_NAMES[layout])}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
};

export default LayoutField;
