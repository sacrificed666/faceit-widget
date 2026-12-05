"use client";

import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";

import { cx } from "@/shared/lib/cx";

import Icon from "../Icon/Icon";
import type { IconName } from "../Icon/icons";

import styles from "./Tabs.module.scss";

export interface Tab<T extends string> {
  value: T;
  label: string;
  icon: IconName;
  content: ReactNode;
}

interface TabsProps<T extends string> {
  label: string;
  tabs: readonly Tab<T>[];
  value: T;
  onChange: (value: T) => void;
  sticky?: boolean;
  className?: string;
}

// Tabs with arrow keys between them, and the panel of the chosen one
const Tabs = <T extends string>({ label, tabs, value, onChange, sticky = false, className }: TabsProps<T>) => {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  // Moves the choice with the arrow keys, Home and End, as a tab list should
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = tabs.findIndex((tab) => tab.value === value);
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, Home: -index, End: tabs.length - 1 - index };
    const move = moves[event.key];
    if (move === undefined) return;
    event.preventDefault();
    const next = tabs[(index + move + tabs.length) % tabs.length];
    if (!next) return;
    onChange(next.value);
    list.current?.querySelector<HTMLButtonElement>(`[data-tab="${next.value}"]`)?.focus();
  };
  return (
    <div className={cx(styles.tabs, className)}>
      <div ref={list} role="tablist" aria-label={label} className={cx(styles.list, sticky && styles.sticky)}>
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            id={`${id}-${tab.value}-tab`}
            data-tab={tab.value}
            aria-selected={tab.value === value}
            aria-controls={`${id}-${tab.value}-panel`}
            tabIndex={tab.value === value ? 0 : -1}
            onClick={() => onChange(tab.value)}
            onKeyDown={onKeyDown}
            className={styles.tab}
          >
            <Icon name={tab.icon} size={16} />
            <span className={styles.label}>{tab.label}</span>
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.value}
          role="tabpanel"
          id={`${id}-${tab.value}-panel`}
          aria-labelledby={`${id}-${tab.value}-tab`}
          hidden={tab.value !== value}
          className={styles.panel}
        >
          {tab.value === value ? tab.content : null}
        </div>
      ))}
    </div>
  );
};

export default Tabs;
