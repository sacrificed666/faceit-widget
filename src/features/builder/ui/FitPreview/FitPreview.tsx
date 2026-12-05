"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";

import { cx } from "@/shared/lib/cx";

import styles from "./FitPreview.module.scss";

interface FitPreviewProps {
  children: ReactNode;
  max?: number;
  style?: CSSProperties;
  className?: string;
}

// The room kept around the content inside its box, in pixels
const ROOM = 16;

// How far ahead of the screen a preview starts to draw
const AHEAD = "0px";

// Whether the box has come near the screen yet
const useSeen = (box: RefObject<HTMLDivElement | null>): boolean => {
  const [seen, setSeen] = useState(false);
  // Watches the box until it first comes near the screen
  useEffect(() => {
    const element = box.current;
    if (seen || !element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setSeen(true);
        observer.disconnect();
      },
      { rootMargin: AHEAD },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [box, seen]);
  return seen;
};

// Shrinks its content to fit the box whole, drawn once the box nears the screen
const FitPreview = ({ children, max = 1, style, className }: FitPreviewProps) => {
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [factor, setFactor] = useState(0.5);
  const seen = useSeen(box);

  // Measures the content at its own size and the box around it
  useEffect(() => {
    const outer = box.current;
    const inner = content.current;
    if (!seen || !outer || !inner) return;
    // The largest scale at which the content fits the box
    const measure = () => {
      const width = inner.offsetWidth;
      const height = inner.offsetHeight;
      if (width === 0 || height === 0) return;
      setFactor(Math.min(max, (outer.clientWidth - ROOM) / width, (outer.clientHeight - ROOM) / height));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(outer);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [max, seen]);

  return (
    <div ref={box} aria-hidden="true" inert style={style} className={cx(styles.box, className)}>
      {seen ? (
        <div ref={content} className={styles.content} style={{ scale: factor }}>
          {children}
        </div>
      ) : null}
    </div>
  );
};

export default FitPreview;
