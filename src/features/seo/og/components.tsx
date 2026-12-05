import type { ReactNode } from "react";

import { levelOf } from "@/features/player/model/levels";

import { OG_COLORS, OG_FAMILY } from "./assets";

// The logo drawn for share cards and icons
export const OgLogo = ({ size = 44, maskable = false }: { size?: number; maskable?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 32 32">
    <defs>
      <linearGradient id="og-fill" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#ff9a4d" />
        <stop offset="1" stopColor="#ff4a00" />
      </linearGradient>
      <linearGradient id="og-sheen" x1="0" y1="0" x2="0" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.32" />
        <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect width="32" height="32" rx={maskable ? 0 : 9} fill="url(#og-fill)" />
    <rect width="32" height="32" rx={maskable ? 0 : 9} fill="url(#og-sheen)" />
    <path
      d="M8.2 10.2 11.6 22l4.4-8.6 4.4 8.6 3.4-11.8"
      fill="none"
      stroke="#1a0b02"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      transform={maskable ? "translate(16 16) scale(0.8) translate(-16 -16)" : undefined}
    />
  </svg>
);

// The FACEIT level ring for share cards
export const OgLevel = ({ level, size }: { level: number; size: number }) => {
  const { color } = levelOf(level);
  const radius = 9.5;
  const circumference = 2 * Math.PI * radius;
  const arc = circumference * 0.75;
  const filled = (arc * Math.min(Math.max(level, 0), 10)) / 10;
  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", top: 0, left: 0 }}>
        <circle cx="12" cy="12" r="12" fill="#1f1f22" />
        <circle
          cx="12"
          cy="12"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray={`${String(arc)} ${String(circumference)}`}
          transform="rotate(135 12 12)"
        />
        <circle
          cx="12"
          cy="12"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray={`${String(filled)} ${String(circumference)}`}
          transform="rotate(135 12 12)"
        />
      </svg>
      <span style={{ fontSize: Math.round(size * (level >= 10 ? 0.34 : 0.4)), fontWeight: 800, color }}>{level}</span>
    </div>
  );
};

// The shared frame of a share card: logo, name, kicker and content
export const OgFrame = ({ children, kicker, name }: { children: ReactNode; kicker: string; name: string }) => (
  <div
    style={{
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      padding: "56px 64px",
      background: OG_COLORS.plane,
      backgroundImage: "radial-gradient(900px 420px at 50% -140px, rgba(255, 85, 0, 0.30), rgba(15, 16, 17, 0) 70%)",
      color: OG_COLORS.ink,
      fontFamily: OG_FAMILY,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <OgLogo />
      <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: -0.5 }}>{name}</span>
      <span style={{ marginLeft: "auto", fontSize: 22, fontWeight: 600, color: OG_COLORS.muted }}>{kicker}</span>
    </div>
    {children}
  </div>
);
