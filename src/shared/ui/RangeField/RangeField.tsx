"use client";

import { useId } from "react";

import styles from "./RangeField.module.scss";

interface RangeFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  written: string;
  hint?: string;
  onChange: (value: number) => void;
}

// A slider with its name, its value written out and a hint
const RangeField = ({ label, value, min, max, step, written, hint, onChange }: RangeFieldProps) => {
  const id = useId();
  const hintId = useId();
  const share = ((value - min) / (max - min)) * 100;
  return (
    <div className={styles.field}>
      <div className={styles.line}>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        <output htmlFor={id} className={styles.output}>
          {written}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={written}
        aria-describedby={hint ? hintId : undefined}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
        style={{ "--fill": `${String(share)}%` }}
        className={styles.range}
      />
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export default RangeField;
