import { expect, test } from "@playwright/test";

test.describe("with a Ukrainian browser", () => {
  test.use({ locale: "uk-UA" });

  test("opens the builder in the browser language", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/uk$/u);
    await expect(page.locator("html")).toHaveAttribute("lang", "uk");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ваша статистика FACEIT на стримі");
  });

  test("prefers the language chosen earlier", async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "faceit-widget-locale", value: "pl", url: baseURL ?? "" }]);
    await page.goto("/");
    await expect(page).toHaveURL(/\/pl$/u);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Twoje statystyki FACEIT na streamie");
  });
});

test("lowercases the language of an address", async ({ page }) => {
  await page.goto("/EN");
  await expect(page).toHaveURL(/\/en$/u);
});

test("answers unknown pages with a translated 404", async ({ page }) => {
  const missing = await page.goto("/de/nope");
  expect(missing?.status()).toBe(404);
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hier ist nichts");
  await expect(page.getByRole("link", { name: "Baukasten des Widgets" })).toHaveAttribute("href", "/de");
});

test("answers the health checks", async ({ request }) => {
  expect(await (await request.get("/healthz")).text()).toBe("ok\n");
  expect(await (await request.get("/healthz/faceit")).json()).toEqual({ status: "ok" });
});

test("answers a chat bot with one line in the chosen language", async ({ request }) => {
  const player = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";
  const reply = await request.get(`/api/chat?player=${player}&lang=uk&tz=Europe/Kyiv`);
  expect(reply.headers()["content-type"]).toBe("text/plain; charset=utf-8");
  expect(await reply.text()).toMatch(/^anna: \d.*ELO, рівень 10 · .* · останні 20: K\/D /u);
  expect(await (await request.get("/api/chat?player=nope&lang=de")).text()).toBe("FACEIT kennt diesen Spieler nicht");
});

test("draws the card of the day as a picture", async ({ request }) => {
  const card = await request.get("/api/card?player=0b7d1c2e-5a4f-4e3b-9c8d-000000000001&lang=en&tz=UTC");
  expect(card.status()).toBe(200);
  expect(card.headers()["content-type"]).toBe("image/png");
  expect((await card.body()).byteLength).toBeGreaterThan(10_000);
  expect((await request.get("/api/card?player=nope")).status()).toBe(400);
});
