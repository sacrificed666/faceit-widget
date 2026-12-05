import type { ReactNode } from "react";
import { useId } from "react";

import { cx } from "@/shared/lib/cx";

import styles from "./Switch.module.scss";

interface SwitchProps {
  label: string;
  hint?: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

// A row of a list: the name and its hint, then an on and off switch
const Switch = ({ label, hint, checked, onChange, disabled = false }: SwitchProps) => {
  const labelId = useId();
  const hintId = useId();
  return (
    <label className={cx(styles.row, disabled && styles.disabled)}>
      <span className={styles.text}>
        <span id={labelId} className={styles.label}>
          {label}
        </span>
        {hint ? (
          <span id={hintId} className={styles.hint}>
            {hint}
          </span>
        ) : null}
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        checked={checked}
        disabled={disabled}
        aria-describedby={hint ? hintId : undefined}
        onChange={(event) => onChange(event.currentTarget.checked)}
        className={styles.input}
      />
      <span aria-hidden="true" className={styles.track}>
        <span className={styles.thumb} />
      </span>
    </label>
  );
};

export default Switch;
