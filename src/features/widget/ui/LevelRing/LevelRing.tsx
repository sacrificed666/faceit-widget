import { LEVELS, levelOf } from "@/features/player/model/levels";
import { cx } from "@/shared/lib/cx";

import styles from "./LevelRing.module.scss";

export type LevelStyle = "ring" | "plate" | "solid";

interface LevelRingProps {
  level: number;
  label: string;
  size?: number;
  variant?: LevelStyle;
  className?: string;
}

const RADIUS = 9.5;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const ARC = CIRCUMFERENCE * 0.75;

// The digit of the level in the middle of the mark
const Digit = ({ level, color }: { level: number; color: string }) => (
  <text
    x="12"
    y="12.5"
    textAnchor="middle"
    dominantBaseline="middle"
    fill={color}
    fontSize={level >= 10 ? 8.5 : 10}
    fontWeight="800"
    fontFamily="inherit"
  >
    {level}
  </text>
);

// The open ring filled a tenth per level, as FACEIT draws it
const Ring = ({ level, color }: { level: number; color: string }) => {
  const filled = (ARC * Math.min(Math.max(level, 0), LEVELS.length)) / LEVELS.length;
  return (
    <>
      <circle cx="12" cy="12" r="12" fill="#1f1f22" />
      <circle
        cx="12"
        cy="12"
        r={RADIUS}
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.12"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray={`${String(ARC)} ${String(CIRCUMFERENCE)}`}
        transform="rotate(135 12 12)"
      />
      <circle
        cx="12"
        cy="12"
        r={RADIUS}
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray={`${String(filled)} ${String(CIRCUMFERENCE)}`}
        transform="rotate(135 12 12)"
      />
      <Digit level={level} color={color} />
    </>
  );
};

// The level in its FACEIT colour: an open ring, a framed plate or a solid disc
const LevelRing = ({ level, label, size = 40, variant = "ring", className }: LevelRingProps) => {
  const { color } = levelOf(level);
  return (
    <span className={cx(styles.ring, variant === "plate" && styles.plate, className)} title={label}>
      <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
        {variant === "ring" ? <Ring level={level} color={color} /> : null}
        {variant === "plate" ? (
          <>
            <rect x="1" y="1" width="22" height="22" rx="6" fill="#1f1f22" stroke={color} strokeWidth="1.6" />
            <Digit level={level} color={color} />
          </>
        ) : null}
        {variant === "solid" ? (
          <>
            <circle cx="12" cy="12" r="12" fill={color} />
            <Digit level={level} color="#111110" />
          </>
        ) : null}
      </svg>
      <span className="visually-hidden">{label}</span>
    </span>
  );
};

export default LevelRing;
