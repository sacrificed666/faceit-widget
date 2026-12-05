"use client";

import { useEffect } from "react";

import styles from "./PressLight.module.scss";

// What a press lights: a button or a link drawn as one
const PRESSABLE = "button, a[href], summary, [role='button']";

// Larger than this, a pressed thing is a tile or a card, which keeps still
const LARGEST = { width: 480, height: 120 };

// Whether a control is drawn as a button: a fill or an edge of its own
const drawn = (style: CSSStyleDeclaration) =>
  !["", "rgba(0, 0, 0, 0)", "transparent"].includes(style.backgroundColor) ||
  !(style.boxShadow === "" || /\bnone$/u.test(style.boxShadow));

// The app's accent as the browser writes a computed colour
const accentColour = () => {
  const probe = document.createElement("span");
  probe.style.color = "var(--color-accent, var(--accent))";
  document.body.append(probe);
  const colour = getComputedStyle(probe).color;
  probe.remove();
  return colour;
};

// The flash: a red button's own red, its words on an accent fill, else the accent
const toneOf = (style: CSSStyleDeclaration) => {
  const [red = 0, green = 0, blue = 0] = (style.color.match(/\d+/g) ?? []).map(Number);
  if (red > green + 60 && red > blue + 40) return style.color;
  const accent = accentColour();
  return style.backgroundColor === accent ? style.color : accent;
};

// A press lights the pressed control for a moment, in its own shape
const PressLight = () => {
  useEffect(() => {
    // After the first page, later changes count their figures up
    const entered = window.setTimeout(() => {
      document.documentElement.dataset.entered = "";
    }, 1300);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => window.clearTimeout(entered);
    // Lays a short flash over the pressed control, cut to its corners
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 || !(event.target instanceof Element)) return;
      const control = event.target.closest<HTMLElement>(PRESSABLE);
      if (!control || control.matches(":disabled, [aria-disabled='true']")) return;
      const box = control.getBoundingClientRect();
      if (box.width > LARGEST.width || box.height > LARGEST.height) return;
      const style = getComputedStyle(control);
      if (!drawn(style)) return;
      const flash = document.createElement("span");
      flash.className = styles.flash ?? "";
      flash.style.cssText = `left:${String(box.left)}px;top:${String(box.top)}px;width:${String(box.width)}px;height:${String(box.height)}px;border-radius:${style.borderRadius};clip-path:${style.clipPath};color:${toneOf(style)}`;
      document.body.append(flash);
      flash.addEventListener("animationend", () => flash.remove(), { once: true });
    };
    document.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      window.clearTimeout(entered);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);
  return null;
};

export default PressLight;
