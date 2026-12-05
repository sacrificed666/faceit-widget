import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { alternates } from "@/features/seo/model/seo";
import TeamBuilder from "@/features/team/ui/TeamBuilder/TeamBuilder";
import { allWidgetMessages } from "@/features/widget/api/messages";
import { isLocale } from "@/shared/i18n/locales";
import { getI18n } from "@/shared/i18n/server";

import styles from "../page.module.scss";

// The title, description and address of the team builder in every language
export const generateMetadata = async ({ params }: PageProps<"/[locale]/team">): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { t } = await getI18n(locale);
  return { title: t("team.hero.title"), description: t("team.hero.lead"), alternates: alternates(locale, "/team") };
};

// The team builder page: a short introduction and the builder of a team widget
const TeamPage = async ({ params }: PageProps<"/[locale]/team">) => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [{ t }, widgetMessages] = await Promise.all([getI18n(locale), allWidgetMessages()]);
  return (
    <>
      <section className={styles.hero}>
        <p className={styles.kicker}>{t("hero.kicker")}</p>
        <h1 className={styles.title}>{t("team.hero.title")}</h1>
        <p className={styles.lead}>{t("team.hero.lead")}</p>
      </section>
      <TeamBuilder widgetMessages={widgetMessages} />
    </>
  );
};

export default TeamPage;
