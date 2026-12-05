import type { MetadataRoute } from "next";

import { alternates } from "@/features/seo/model/seo";
import { LOCALES } from "@/shared/i18n/locales";
import { siteUrl } from "@/shared/lib/site";

// Both builders in every language, each linking its others
const sitemap = (): MetadataRoute.Sitemap => {
  const base = siteUrl();
  const languages = Object.fromEntries(
    Object.entries(alternates("en").languages).map(([language, href]) => [language, new URL(href, base).href]),
  );
  // The links of a page in every language, as full addresses
  const languagesOf = (path: string) =>
    Object.fromEntries(
      Object.entries(alternates("en", path).languages).map(([language, href]) => [language, new URL(href, base).href]),
    );
  return LOCALES.flatMap((locale) => [
    {
      url: new URL(`/${locale}`, base).href,
      changeFrequency: "monthly" as const,
      priority: 1,
      alternates: { languages },
    },
    {
      url: new URL(`/${locale}/team`, base).href,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: { languages: languagesOf("/team") },
    },
    {
      url: new URL(`/${locale}/chat`, base).href,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: { languages: languagesOf("/chat") },
    },
  ]);
};

export default sitemap;
