"use client";

import { usePathname } from "next/navigation";

import type { Locale } from "@/shared/i18n/locales";
import { cx } from "@/shared/lib/cx";
import { chatPath, homePath, teamPath } from "@/shared/lib/urls";
import IntentLink from "@/shared/ui/IntentLink/IntentLink";

import styles from "./Header.module.scss";

interface HeaderNavProps {
  locale: Locale;
  label: string;
  player: string;
  team: string;
  chat: string;
}

// The builders of a player and a team and the chat page, loaded on intent
const HeaderNav = ({ locale, label, player, team, chat }: HeaderNavProps) => {
  const pathname = usePathname();
  const onTeam = pathname.endsWith("/team");
  const onChat = pathname.endsWith("/chat");
  const onPlayer = !onTeam && !onChat;
  return (
    <nav aria-label={label} className={styles.nav}>
      <IntentLink
        href={homePath(locale)}
        aria-current={onPlayer ? "page" : undefined}
        className={cx(styles.link, onPlayer && styles.on)}
      >
        {player}
      </IntentLink>
      <IntentLink
        href={teamPath(locale)}
        aria-current={onTeam ? "page" : undefined}
        className={cx(styles.link, onTeam && styles.on)}
      >
        {team}
      </IntentLink>
      <IntentLink
        href={chatPath(locale)}
        aria-current={onChat ? "page" : undefined}
        className={cx(styles.link, onChat && styles.on)}
      >
        {chat}
      </IntentLink>
    </nav>
  );
};

export default HeaderNav;
