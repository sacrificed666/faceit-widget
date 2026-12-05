"use client";

import { useEffectEvent, useLayoutEffect, useRef, type RefObject } from "react";

// Keeps what was typed into a field before the page came alive
export const useEarlyTyping = (
  value: string,
  onChange: (value: string) => void,
): RefObject<HTMLInputElement | null> => {
  const field = useRef<HTMLInputElement>(null);
  // Takes the typed words once, right after the field is hydrated
  const takeOver = useEffectEvent(() => {
    const typed = field.current?.value ?? "";
    if (typed !== "" && typed !== value) onChange(typed);
  });
  useLayoutEffect(() => {
    takeOver();
  }, []);
  return field;
};
