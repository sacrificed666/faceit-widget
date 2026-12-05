import type { Metadata } from "next";

import type { I18n } from "@/shared/i18n/context";
import { LOCALE_INFO, LOCALES, type Locale } from "@/shared/i18n/locales";
import { SITE } from "@/shared/lib/site";
import { homePath } from "@/shared/lib/urls";

type Schema = Record<string, unknown>;

export interface Alternates {
  canonical: string;
  languages: Record<string, string>;
}

// JSON-LD that cannot close the script tag it sits in
export const serializeJsonLd = (data: Schema): string => JSON.stringify(data).replaceAll("<", "\\u003c");

// Canonical and hreflang links of a page in every language
export const alternates = (locale: Locale, path = ""): Alternates => {
  const languages: Record<string, string> = Object.fromEntries(LOCALES.map((entry) => [entry, `/${entry}${path}`]));
  languages["x-default"] = path === "" ? "/" : path;
  return { canonical: `/${locale}${path}`, languages };
};

// Open Graph and Twitter metadata of a page
export const social = (
  { locale, t }: Pick<I18n, "locale" | "t">,
  page: { title: string; description: string },
): Pick<Metadata, "openGraph" | "twitter"> => ({
  openGraph: {
    type: "website",
    siteName: t("app.name"),
    locale: LOCALE_INFO[locale].openGraph,
    alternateLocale: LOCALES.filter((entry) => entry !== locale).map((entry) => LOCALE_INFO[entry].openGraph),
    title: page.title,
    description: page.description,
  },
  twitter: { card: "summary_large_image", title: page.title, description: page.description },
});

// The builder as a free schema.org web application by its author
export const appSchema = (base: URL, { locale, t }: Pick<I18n, "locale" | "t">): Schema => {
  const url = new URL(homePath(locale), base).href;
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${url}#app`,
    name: `FACEIT ${t("app.name")}`,
    url,
    description: t("app.description"),
    inLanguage: locale,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: { "@type": "Person", name: SITE.author.name, url: SITE.author.url },
    softwareVersion: SITE.version,
  };
};
