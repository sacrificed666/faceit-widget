import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };

export const OG_COLORS = {
  plane: "#0f1011",
  surface: "#18191b",
  line: "rgba(255, 255, 255, 0.10)",
  ink: "#f5f5f3",
  secondary: "#c3c2b7",
  muted: "#a09f98",
  accent: "#ff5500",
  accentText: "#ff7a3d",
  good: "#3fbf3f",
  bad: "#f06a6a",
};

const FONT_DIRECTORY = join(process.cwd(), "src/shared/assets/fonts");

// Each subset is a family of its own, so a weight is kept for every script
const SUBSETS = { latin: "Montserrat", cyrillic: "Montserrat Cyrillic", "latin-ext": "Montserrat Ext" } as const;
const WEIGHTS = [600, 800] as const;

// The families a share card asks for, Latin first
export const OG_FAMILY = Object.values(SUBSETS).join(", ");

export const OG_FONTS = await Promise.all(
  Object.entries(SUBSETS).flatMap(([subset, name]) =>
    WEIGHTS.map(async (weight) => ({
      name,
      data: await readFile(join(FONT_DIRECTORY, `montserrat-${subset}-${weight}.woff`)),
      weight,
      style: "normal" as const,
    })),
  ),
);
