"use client";

import { useEffect, type RefObject } from "react";

// The room kept between a focused control and a sticky bar, in pixels
const ROOM = 12;

// The sticky bars of a panel, such as its tab list and the link at its foot
const stickyBars = (panel: HTMLElement): HTMLElement[] =>
  [...panel.querySelectorAll<HTMLElement>(":scope > *, [role='tablist']")].filter(
    (node) => getComputedStyle(node).position === "sticky",
  );

// The band of the window that no sticky bar of a panel covers
const freeBand = (panel: HTMLElement, target: HTMLElement): { top: number; bottom: number } => {
  const band = { top: 0, bottom: innerHeight };
  for (const bar of stickyBars(panel)) {
    const edge = bar.getBoundingClientRect();
    if (bar.contains(target) || edge.bottom <= 0 || edge.top >= innerHeight) continue;
    if (edge.top + edge.height / 2 < innerHeight / 2) band.top = Math.max(band.top, edge.bottom);
    else band.bottom = Math.min(band.bottom, edge.top);
  }
  return band;
};

// Scrolls a control reached by the keyboard clear of the sticky bars
const keepClear = (panel: HTMLElement, target: EventTarget | null) => {
  if (!(target instanceof HTMLElement) || !target.matches(":focus-visible")) return;
  const box = (target.closest("label") ?? target).getBoundingClientRect();
  const band = freeBand(panel, target);
  // Focus moves at once, as a smooth scroll would lag behind quick presses of Tab
  if (box.top < band.top + ROOM) window.scrollBy({ top: box.top - band.top - ROOM, behavior: "instant" });
  else if (box.bottom > band.bottom - ROOM) {
    window.scrollBy({ top: box.bottom - band.bottom + ROOM, behavior: "instant" });
  }
};

// Keeps keyboard focus in a panel in view; Safari does not scroll to hidden inputs
export const useKeepFocusClear = (panel: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const node = panel.current;
    if (!node) return;
    // Moves the page once focus lands on a control of the panel
    const onFocus = (event: FocusEvent) => keepClear(node, event.target);
    node.addEventListener("focusin", onFocus);
    return () => node.removeEventListener("focusin", onFocus);
  }, [panel]);
};
