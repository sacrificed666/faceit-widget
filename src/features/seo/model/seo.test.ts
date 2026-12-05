import { describe, expect, it } from "vitest";

import { i18nFor } from "@/test/render";

import { alternates, appSchema, serializeJsonLd, social } from "./seo";

describe("alternates", () => {
  it("links the page in every language with a default", () => {
    const links = alternates("uk");
    expect(links.canonical).toBe("/uk");
    expect(links.languages).toMatchObject({ en: "/en", uk: "/uk", pt: "/pt", "x-default": "/" });
    expect(Object.keys(links.languages)).toHaveLength(11);
    expect(alternates("de", "/x").languages["x-default"]).toBe("/x");
  });
});

describe("social", () => {
  it("describes the page in its language and names the others", () => {
    const meta = social(i18nFor("pl"), { title: "T", description: "D" });
    expect(meta.openGraph).toMatchObject({ locale: "pl_PL", siteName: "Widżet", title: "T", type: "website" });
    expect(meta.openGraph?.alternateLocale).toHaveLength(9);
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
  });
});

describe("appSchema", () => {
  it("describes a free web application", () => {
    const schema = appSchema(new URL("https://widget.example"), i18nFor("en"));
    expect(schema).toMatchObject({
      "@type": "WebApplication",
      url: "https://widget.example/en",
      name: "FACEIT Widget",
      isAccessibleForFree: true,
      inLanguage: "en",
    });
  });

  it("cannot close its script tag", () => {
    expect(serializeJsonLd({ name: "</script>" })).toBe('{"name":"\\u003c/script>"}');
  });
});
