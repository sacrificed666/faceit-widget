"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import type { Profile } from "@/features/player/model/types";
import type { Locale } from "@/shared/i18n/locales";
import { useI18n } from "@/shared/i18n/useI18n";
import { chatPath } from "@/shared/lib/urls";
import Icon from "@/shared/ui/Icon/Icon";

import styles from "./ShareTools.module.scss";

interface ShareToolsProps {
  player: Profile | null;
  language: Locale;
}

// The address of a player's card of the day in a language and the browser's zone
const cardOf = (player: Profile, language: Locale): string =>
  `/api/card?${new URLSearchParams({
    player: player.id,
    lang: language,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
  }).toString()}`;

// The way to the chat commands and the card of the day of a found player
const ShareTools = ({ player, language }: ShareToolsProps) => {
  const { locale, t } = useI18n();
  const [card, setCard] = useState(false);
  const cardUrl = player ? cardOf(player, language) : null;

  return (
    <>
      <section className={styles.group}>
        <h3 className={styles.heading}>{t("chat.title")}</h3>
        <p className={styles.hint}>{t("chat.moved")}</p>
        <Link href={chatPath(locale)} prefetch={false} className={styles.show}>
          <Icon name="link" size={16} />
          {t("chat.open")}
        </Link>
      </section>

      <section className={styles.group}>
        <h3 className={styles.heading}>{t("card.title")}</h3>
        <p className={styles.hint}>{t("card.hint")}</p>
        {player && cardUrl ? (
          card ? (
            <figure className={styles.card}>
              <Image
                src={cardUrl}
                alt={t("card.alt", { nickname: player.nickname })}
                width={1200}
                height={630}
                unoptimized
                className={styles.picture}
              />
              <a href={cardUrl} download={`faceit-${player.nickname}.png`} className={styles.download}>
                <Icon name="arrowDown" size={16} />
                {t("card.download")}
              </a>
            </figure>
          ) : (
            <button type="button" onClick={() => setCard(true)} className={styles.show}>
              <Icon name="image" size={16} />
              {t("card.show")}
            </button>
          )
        ) : (
          <p className={styles.waiting}>{t("link.needPlayer")}</p>
        )}
      </section>
    </>
  );
};

export default ShareTools;
