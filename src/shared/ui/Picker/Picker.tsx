"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { cx } from "@/shared/lib/cx";

import Icon from "../Icon/Icon";

import styles from "./Picker.module.scss";

export interface PickerOption<T extends string> {
  value: T;
  label: string;
  mark?: ReactNode;
  lang?: string;
}

interface PickerProps<T extends string> {
  label: string;
  value: T;
  options: readonly PickerOption<T>[];
  onChange: (value: T) => void;
  hint?: string;
  inline?: boolean;
  hideLabel?: boolean;
  className?: string;
}

// The room kept between the list and the edges of the window, in pixels
const MARGIN = 8;

// The gap between the button and its list, in pixels
const GAP = 4;

// Puts the list under its button, or above it when the window has no room below
const place = (layer: HTMLElement, button: HTMLElement, alignEnd: boolean) => {
  const box = button.getBoundingClientRect();
  const height = layer.offsetHeight;
  const width = Math.max(layer.offsetWidth, box.width);
  const below = window.innerHeight - box.bottom;
  const top = below < height + MARGIN && box.top > below ? box.top - height - GAP : box.bottom + GAP;
  const start = alignEnd ? box.right - width : box.left;
  layer.style.top = `${String(Math.max(MARGIN, top))}px`;
  layer.style.left = `${String(Math.max(MARGIN, Math.min(start, window.innerWidth - width - MARGIN)))}px`;
  layer.style.minWidth = `${String(box.width)}px`;
};

// A select of our own: a button that opens its marked options in the top layer
const Picker = <T extends string>({
  label,
  value,
  options,
  onChange,
  hint,
  inline = false,
  hideLabel = false,
  className,
}: PickerProps<T>) => {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const chosen = Math.max(
    options.findIndex((option) => option.value === value),
    0,
  );
  const current = options[chosen];

  // Shows the list in the top layer at its button; a press elsewhere closes it
  useEffect(() => {
    const floating = layer.current;
    if (!open || !floating) return;
    if (typeof floating.showPopover === "function") floating.showPopover();
    // Follows the button while the page scrolls or the window changes
    const follow = () => {
      if (button.current) place(floating, button.current, inline);
    };
    // Closes when the press lands outside the picker
    const onDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    follow();
    list.current?.focus();
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("scroll", follow, true);
    window.addEventListener("resize", follow);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", follow, true);
      window.removeEventListener("resize", follow);
    };
  }, [open, inline]);

  // Keeps the active option in view while the keys move through a long list
  useEffect(() => {
    if (open) list.current?.querySelector(`[data-index="${String(active)}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  // Opens the list on the chosen option
  const show = () => {
    setActive(chosen);
    setOpen(true);
  };

  // Takes an option, closes the list and gives the focus back to the button
  const pick = (index: number) => {
    const option = options[index];
    if (option) onChange(option.value);
    setOpen(false);
    button.current?.focus();
  };

  // Arrows, Home and End move; Enter takes; Escape and Tab close; letters find
  const onListKey = (event: KeyboardEvent<HTMLUListElement>) => {
    const last = options.length - 1;
    const moves: Record<string, number> = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: last };
    const move = moves[event.key];
    if (move !== undefined) {
      event.preventDefault();
      setActive(Math.min(Math.max(move, 0), last));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(active);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      button.current?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    } else if (event.key.length === 1) {
      const letter = event.key.toLocaleLowerCase();
      const ahead = [...options.slice(active + 1), ...options.slice(0, active + 1)];
      const found = ahead.find((option) => option.label.toLocaleLowerCase().startsWith(letter));
      if (found) setActive(options.indexOf(found));
    }
  };

  // Arrow keys on the closed capsule open the list
  const onButtonKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      show();
    }
  };

  return (
    <div ref={root} className={cx(styles.picker, inline && styles.inline, className)}>
      <span id={`${id}-label`} className={hideLabel ? "visually-hidden" : styles.label}>
        {label}
      </span>
      <div className={styles.anchor}>
        <button
          ref={button}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-labelledby={`${id}-label ${id}-button`}
          aria-describedby={hint ? `${id}-hint` : undefined}
          id={`${id}-button`}
          onClick={() => (open ? setOpen(false) : show())}
          onKeyDown={onButtonKey}
          className={cx(styles.button, open && styles.open)}
        >
          {current?.mark ? <span className={styles.mark}>{current.mark}</span> : null}
          <span lang={current?.lang} className={styles.value}>
            {current?.label}
          </span>
          <Icon name="chevronDown" size={16} className={styles.chevron} />
        </button>
        {open ? (
          <div ref={layer} popover="manual" className={styles.layer}>
            <ul
              ref={list}
              id={`${id}-list`}
              role="listbox"
              tabIndex={0}
              aria-labelledby={`${id}-label`}
              aria-activedescendant={`${id}-option-${String(active)}`}
              onKeyDown={onListKey}
              className={styles.list}
            >
              {options.map((option, index) => (
                <li
                  key={option.value}
                  id={`${id}-option-${String(index)}`}
                  role="option"
                  data-index={index}
                  aria-selected={option.value === value}
                  lang={option.lang}
                  onPointerEnter={() => setActive(index)}
                  onClick={() => pick(index)}
                  className={cx(styles.option, index === active && styles.active)}
                >
                  {option.mark ? <span className={styles.mark}>{option.mark}</span> : null}
                  <span className={styles.value}>{option.label}</span>
                  {option.value === value ? <Icon name="check" size={16} className={styles.check} /> : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      {hint ? (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export default Picker;
