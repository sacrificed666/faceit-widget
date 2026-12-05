import type { ReactNode } from "react";
import { useId } from "react";

import { cx } from "@/shared/lib/cx";

import Icon from "../Icon/Icon";
import type { IconName } from "../Icon/icons";

import styles from "./Panel.module.scss";

interface PanelProps {
  title: string;
  icon: IconName;
  children: ReactNode;
  aside?: ReactNode;
  className?: string;
}

// A block of the page: an icon on a tinted disc, a heading and its content
const Panel = ({ title, icon, children, aside, className }: PanelProps) => {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cx(styles.panel, className)}>
      <div className={styles.head}>
        <span className={styles.icon}>
          <Icon name={icon} size={18} />
        </span>
        <h2 id={headingId} className={styles.title}>
          {title}
        </h2>
        {aside ? <div className={styles.aside}>{aside}</div> : null}
      </div>
      {children}
    </section>
  );
};

export default Panel;
