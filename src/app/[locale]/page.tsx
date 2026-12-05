import type { Metadata } from "next";
import { notFound } from "next/navigation";

import Builder from "@/features/builder/ui/Builder/Builder";
import { alternates, appSchema } from "@/features/seo/model/seo";
import JsonLd from "@/features/seo/ui/JsonLd/JsonLd";
import { allWidgetMessages } from "@/features/widget/api/messages";
import { isLocale } from "@/shared/i18n/locales";
import { getI18n } from "@/shared/i18n/server";
import { siteUrl } from "@/shared/lib/site";

import styles from "./page.module.scss";

// The address of the builder in every language
export const generateMetadata = async ({ params }: PageProps<"/[locale]">): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { alternates: alternates(locale) };
};

// The builder page: a short introduction and the builder itself
const BuilderPage = async ({ params }: PageProps<"/[locale]">) => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [i18n, widgetMessages] = await Promise.all([getI18n(locale), allWidgetMessages({ team: false })]);
  const { t } = i18n;

  return (
    <>
      <JsonLd data={appSchema(siteUrl(), i18n)} />
      <section className={styles.hero}>
        <p className={styles.kicker}>{t("hero.kicker")}</p>
        <h1 className={styles.title}>{t("hero.title")}</h1>
        <p className={styles.lead}>{t("hero.lead")}</p>
      </section>
      <Builder widgetMessages={widgetMessages} />
    </>
  );
};

export default BuilderPage;
