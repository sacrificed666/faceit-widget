"use client";

import { useId } from "react";

import Icon from "../Icon/Icon";

import styles from "./ColorField.module.scss";

interface ColorFieldProps {
  label: string;
  value: string;
  fallback: string;
  autoLabel: string;
  onChange: (value: string) => void;
}

// A colour of its own or the theme's: a swatch that opens the picker
const ColorField = ({ label, value, fallback, autoLabel, onChange }: ColorFieldProps) => {
  const id = useId();
  const own = value !== "auto";
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.swatch} style={{ background: `#${own ? value : fallback}` }}>
        <span className="visually-hidden">{label}</span>
        <input
          id={id}
          type="color"
          value={`#${own ? value : fallback}`}
          onChange={(event) => onChange(event.currentTarget.value.slice(1).toLowerCase())}
          className={styles.input}
        />
      </label>
      <span className={styles.text}>
        <span className={styles.label}>{label}</span>
        <span className={styles.value}>{own ? `#${value.toUpperCase()}` : autoLabel}</span>
      </span>
      {own ? (
        <button
          type="button"
          onClick={() => onChange("auto")}
          aria-label={`${label}: ${autoLabel}`}
          className={styles.reset}
        >
          <Icon name="refresh" size={14} />
        </button>
      ) : null}
    </div>
  );
};

export default ColorField;
