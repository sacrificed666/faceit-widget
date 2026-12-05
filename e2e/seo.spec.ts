import { expect, test } from "@playwright/test";

import { LOCALES } from "../src/shared/i18n/locales";

test.skip(({ isMobile }) => isMobile, "The markup for search engines is the same on every screen");

test("links every language version of the builder", async ({ page, baseURL }) => {
  await page.goto("/uk");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${baseURL}/uk`);
  const languages = await page
    .locator('link[rel="alternate"][hreflang]')
    .evaluateAll((links) => links.map((link) => link.getAttribute("hreflang")));
  expect(new Set(languages)).toEqual(new Set([...LOCALES, "x-default"]));
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "uk_UA");
});

test("describes the builder with structured data", async ({ page }) => {
  await page.goto("/en");
  const json = await page.locator('script[type="application/ld+json"]').first().textContent();
  const schema: unknown = JSON.parse(json ?? "null");
  expect(schema).toHaveProperty("@type", "WebApplication");
  expect(schema).toHaveProperty("isAccessibleForFree", true);
});

test("lists every language in the sitemap", async ({ request, baseURL }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const locale of LOCALES) expect(xml).toContain(`<loc>${baseURL}/${locale}</loc>`);
  expect(xml).not.toContain("/overlay/");
});

for (const path of ["/en", "/it"]) {
  test(`serves a share image for ${path}`, async ({ page, request }) => {
    await page.goto(path);
    const image = await page.locator('meta[property="og:image"]').first().getAttribute("content");
    const response = await request.get(image ?? "");
    expect(response.headers()["content-type"]).toBe("image/png");
  });
}

test("names a security contact that has not expired", async ({ request }) => {
  const text = await (await request.get("/.well-known/security.txt")).text();
  expect(text).toMatch(/^Contact: https:\/\/github\.com\/sacrificed666\/faceit-widget\/security\/advisories\/new$/mu);
  const expires = Date.parse(/^Expires: (?<date>.+)$/mu.exec(text)?.groups?.date ?? "");
  expect(expires).toBeGreaterThan(Date.now());
});
