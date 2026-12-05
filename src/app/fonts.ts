import {
  Exo_2,
  Golos_Text,
  Jura,
  Montserrat,
  Oswald,
  Play,
  Press_Start_2P,
  Rubik,
  Russo_One,
  Tektur,
  Unbounded,
} from "next/font/google";

// Montserrat, self-hosted at build time; only Latin is preloaded
export const montserrat = Montserrat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-montserrat",
});

// Unbounded for wide figures on the widget, loaded only when a widget uses it
export const unbounded = Unbounded({
  subsets: ["latin"],
  display: "swap",
  weight: ["700"],
  variable: "--font-unbounded",
  preload: false,
});

// Oswald, a condensed face for the widget, with Cyrillic
export const oswald = Oswald({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  weight: ["500", "700"],
  variable: "--font-oswald",
  preload: false,
});

// Exo 2, a technical face for the widget, with Cyrillic
export const exo = Exo_2({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  weight: ["600", "800"],
  variable: "--font-exo",
  preload: false,
});

// Russo One, a bold display face for the widget, with Cyrillic
export const russo = Russo_One({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  weight: "400",
  variable: "--font-russo",
  preload: false,
});

// Golos Text, a calm grotesque for the widget, with Cyrillic
export const golos = Golos_Text({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  weight: ["600", "800"],
  variable: "--font-golos",
  preload: false,
});

// Rubik, a rounded face for the widget, with Cyrillic
export const rubik = Rubik({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  weight: ["600", "800"],
  variable: "--font-rubik",
  preload: false,
});

// Play, a squared technical face for the widget, with Cyrillic
export const play = Play({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  weight: ["400", "700"],
  variable: "--font-play",
  preload: false,
});

// Tektur, an angular gaming face for the widget, with Cyrillic
export const tektur = Tektur({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  weight: ["600", "800"],
  variable: "--font-tektur",
  preload: false,
});

// Jura, a light science fiction face for the widget, with Cyrillic
export const jura = Jura({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  weight: ["600", "700"],
  variable: "--font-jura",
  preload: false,
});

// Press Start 2P, an arcade pixel face for the widget, with Cyrillic
export const pixel = Press_Start_2P({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  weight: "400",
  variable: "--font-pixel",
  preload: false,
});

// Every face as the class names of the root element
export const FONT_VARIABLES = [montserrat, unbounded, oswald, exo, russo, golos, rubik, play, tektur, jura, pixel]
  .map((font) => font.variable)
  .join(" ");
