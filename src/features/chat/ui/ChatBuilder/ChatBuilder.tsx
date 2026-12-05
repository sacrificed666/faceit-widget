"use client";

import { useSyncExternalStore } from "react";

import { updateBuilder, useBuilder } from "@/features/builder/model/store";
import { usePlayerLookup } from "@/features/builder/model/usePlayerLookup";
import PlayerField from "@/features/builder/ui/PlayerField/PlayerField";
import { LOCALE_INFO, LOCALES, type Locale } from "@/shared/i18n/locales";
import { useI18n } from "@/shared/i18n/useI18n";
import { useOrigin } from "@/shared/lib/useOrigin";
import Flag from "@/shared/ui/Flag/Flag";
import Picker from "@/shared/ui/Picker/Picker";

import { BOT_IDS, BOTS, CHAT_KINDS, chatUrl, DEFAULT_NAMES, type Bot, type ChatKind } from "../../model/commands";
import { updateChat, useChat } from "../../model/store";
import CommandRow from "../CommandRow/CommandRow";

import styles from "./ChatBuilder.module.scss";

// The time zone never changes while the page is open
const noSubscribe = () => () => {};

// The browser's time zone, which decides when today begins
const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

// The server does not know the zone of the streamer
const noZone = () => "";

// Renames one command and keeps the others
const rename = (kind: ChatKind, name: string) =>
  updateChat((state) => ({ ...state, names: { ...state.names, [kind]: name } }));

// Bots ignore the case of a command, so !Elo and !elo are the same command
const sameName = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase();

// The chat page: the profile, the bot and language, and a line for each command
const ChatBuilder = () => {
  const { locale, t } = useI18n();
  const { nickname } = useBuilder();
  const lookup = usePlayerLookup(nickname);
  const { bot, names, language: chosen } = useChat();
  const origin = useOrigin();
  const zone = useSyncExternalStore(noSubscribe, browserZone, noZone);
  const language = chosen ?? locale;
  const player = lookup.status === "found" ? lookup.profile : null;
  // A name being typed may be empty for a moment; the line keeps the usual one
  const nameOf = (kind: ChatKind) => names[kind] || DEFAULT_NAMES[kind];

  return (
    <div className={styles.page}>
      <div className={styles.side}>
        <section className={styles.panel}>
          <PlayerField
            nickname={nickname}
            lookup={lookup}
            onChange={(next) => updateBuilder((state) => ({ ...state, nickname: next }))}
          />
        </section>
        <section className={styles.panel}>
          <Picker<Bot>
            label={t("chat.bot")}
            inline
            value={bot}
            options={BOT_IDS.map((value) => ({ value, label: BOTS[value].name }))}
            onChange={(next) => updateChat((state) => ({ ...state, bot: next }))}
          />
          <Picker<Locale>
            label={t("chat.language")}
            value={language}
            options={LOCALES.map((entry) => ({
              value: entry,
              label: LOCALE_INFO[entry].name,
              lang: entry,
              mark: <Flag country={LOCALE_INFO[entry].flag} height={14} />,
            }))}
            onChange={(next) => updateChat((state) => ({ ...state, language: next }))}
          />
          {zone ? <p className={styles.hint}>{t("chat.zone", { zone })}</p> : null}
        </section>
        <section className={styles.panel}>
          <h2 className={styles.heading}>{t("chat.steps")}</h2>
          <ol className={styles.steps}>
            <li>{t("chat.step.bot")}</li>
            <li>{t("chat.step.copy")}</li>
            <li>{t("chat.step.try")}</li>
          </ol>
        </section>
      </div>
      <section aria-labelledby="chat-commands" className={styles.panel}>
        <h2 id="chat-commands" className={styles.heading}>
          {t("chat.commands")}
        </h2>
        {player && origin ? (
          <ol className={styles.commands}>
            {CHAT_KINDS.map((kind, index) => {
              const query = { player: player.id, language, zone, kind };
              const taken = CHAT_KINDS.some((other) => other !== kind && sameName(nameOf(other), nameOf(kind)));
              return (
                <CommandRow
                  key={kind}
                  number={index + 1}
                  kind={kind}
                  name={names[kind]}
                  taken={taken}
                  line={BOTS[bot].line(nameOf(kind), chatUrl(origin, query))}
                  replyUrl={chatUrl("", query)}
                  onName={(name) => rename(kind, name)}
                />
              );
            })}
          </ol>
        ) : (
          <p className={styles.hint}>{t("chat.needPlayer")}</p>
        )}
      </section>
    </div>
  );
};

export default ChatBuilder;
