import { cx } from "@/shared/lib/cx";
import Logo from "@/shared/ui/Logo/Logo";

import type { Theme } from "../../model/settings";

import styles from "./OverlayNotice.module.scss";

interface OverlayNoticeProps {
  message: string;
  theme: Theme;
  busy?: boolean;
}

// A small box on the scene in place of the widget: loading, or what to fix
const OverlayNotice = ({ message, theme, busy = false }: OverlayNoticeProps) => (
  <output aria-live="polite" aria-busy={busy} className={cx(styles.notice, styles[theme], busy && styles.busy)}>
    <Logo size={24} />
    <span>{message}</span>
  </output>
);

export default OverlayNotice;
