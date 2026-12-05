// Takes the pictures of the README and the docs from a running app
import { mkdir, writeFile } from "node:fs/promises";
import process from "node:process";

import { chromium } from "@playwright/test";

// The app, its player, where the pictures go and how long a page settles
const BASE = process.argv[2] ?? "http://localhost:3000";
const NICKNAME = process.env.SCREENSHOT_PLAYER ?? "anna";
const OUT = new URL(process.env.SCREENSHOT_DIR ?? "../docs/images/", import.meta.url);
const SETTLE = 1500;
const DESKTOP = { viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 };
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const WIDGET = { viewport: { width: 900, height: 360 }, deviceScaleFactor: 2 };

// Saves a picture next to the others
const save = (name, buffer) => writeFile(new URL(name, OUT), buffer);

// The builder in a theme with the player found
const builder = async (browser, device, theme, locale = "en") => {
  const context = await browser.newContext({ ...device, locale: "en-GB", colorScheme: theme });
  await context.addInitScript((value) => localStorage.setItem("faceit-widget/theme", value), theme);
  const page = await context.newPage();
  await page.goto(new URL(`/${locale}`, BASE).href);
  await page.getByRole("heading", { level: 1 }).waitFor();
  await page.waitForLoadState("networkidle");
  const live = page.waitForResponse((response) => /\/api\/players\/[\w-]+$/u.test(response.url()) && response.ok());
  await page.getByRole("searchbox").fill(NICKNAME);
  await live;
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(SETTLE);
  return page;
};

// Takes a picture of the window and closes it
const shoot = async (page, name, fullPage = false) => {
  await save(name, await page.screenshot({ type: "jpeg", quality: 85, fullPage }));
  await page.context().close();
};

// The map behind the widgets: Mirage from the Counter-Strike Wiki
const BACKDROP =
  "https://static.wikia.nocookie.net/cswikia/images/f/f5/De_mirage_cs2.png/revision/latest/scale-to-width-down/1280?cb=20230807124319";

// One preset of the widget on a map, as OBS would show it
const widget = async (browser, href, name) => {
  const context = await browser.newContext(WIDGET);
  const page = await context.newPage();
  await page.goto(href);
  await page.getByRole("article").waitFor({ timeout: 20_000 });
  await page.addStyleTag({
    content: `body{background:linear-gradient(rgb(0 0 0/15%),rgb(0 0 0/15%)),url("${BACKDROP}") center/cover!important;min-height:100vh}`,
  });
  await page.waitForTimeout(SETTLE);
  const box = await page.getByRole("article").boundingBox();
  if (!box) throw new Error("The widget has no box");
  await save(
    `widget-${name}.png`,
    await page.screenshot({
      clip: { x: 0, y: 0, width: Math.ceil(box.x + box.width + 16), height: Math.ceil(box.y + box.height + 16) },
    }),
  );
  await context.close();
};

// Picks a preset on the builder and reads the link it makes
const linkOf = async (page, preset) => {
  await page.getByRole("button", { name: preset, exact: true }).click();
  return page.getByRole("textbox", { name: /browser source/u }).inputValue();
};

// The card of the day of the player of a widget link, as the builder offers it
const card = async (href) => {
  const player = new URL(href).searchParams.get("player") ?? "";
  const response = await fetch(new URL(`/api/card?player=${player}&lang=en&tz=UTC`, BASE));
  if (!response.ok) throw new Error(`The card answered ${String(response.status)}`);
  await save("card-of-the-day.png", Buffer.from(await response.arrayBuffer()));
};

// The presets of the README, each by the name of its tile
const PRESETS = { classic: "Classic", neon: "Neon", esports: "Esports", tile: "Level tile" };

const browser = await chromium.launch();
try {
  await mkdir(OUT, { recursive: true });
  await shoot(await builder(browser, DESKTOP, "dark"), "builder-dark.jpg");
  await shoot(await builder(browser, DESKTOP, "light"), "builder-light.jpg");
  await shoot(await builder(browser, PHONE, "dark", "uk"), "builder-phone-uk.jpg");
  const page = await builder(browser, DESKTOP, "dark");
  const links = {};
  await Object.entries(PRESETS).reduce(async (previous, [name, preset]) => {
    await previous;
    links[name] = await linkOf(page, preset);
  }, Promise.resolve());
  await page.context().close();
  await Promise.all([
    ...Object.entries(links).map(([name, href]) => widget(browser, href, name)),
    card(links.classic ?? ""),
  ]);
} finally {
  await browser.close();
}
process.stdout.write(`Pictures saved in ${OUT.pathname}\n`);
