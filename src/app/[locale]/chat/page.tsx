import type { Metadata } from "next";
import { notFound } from "next/navigation";

import ChatBuilder from "@/features/chat/ui/ChatBuilder/ChatBuilder";
import { alternates } from "@/features/seo/model/seo";
import { isLocale } from "@/shared/i18n/locales";
import { getI18n } from "@/shared/i18n/server";

import styles from "../page.module.scss";

// The title, description and address of the chat page in every language
export const generateMetadata = async ({ params }: PageProps<"/[locale]/chat">): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getI18n(locale);
  return { title: t("chat.hero.title"), description: t("chat.hero.lead"), alternates: alternates(locale, "/chat") };
};

// The chat page: a short introduction and the commands for a chat bot
const ChatPage = async ({ params }: PageProps<"/[locale]/chat">) => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { t } = await getI18n(locale);
  return (
    <>
      <section className={styles.hero}>
        <p className={styles.kicker}>{t("hero.kicker")}</p>
        <h1 className={styles.title}>{t("chat.hero.title")}</h1>
        <p className={styles.lead}>{t("chat.hero.lead")}</p>
      </section>
      <ChatBuilder />
    </>
  );
};

export default ChatPage;
