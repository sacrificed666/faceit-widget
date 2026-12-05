import { AxeBuilder } from "@axe-core/playwright";

import { expect, test, type Page } from "./fixtures";
import { clippedText, openSettings } from "./helpers";

const ANNA = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";

test.use({ reducedMotion: "reduce" });

// Axe violations of a page
const violations = async (page: Page) => {
  const results = await new AxeBuilder({ page })
    .options({ rules: { "label-content-name-mismatch": { enabled: true }, "target-size": { enabled: true } } })
    .analyze();
  return results.violations.map((violation) => ({
    rule: violation.id,
    targets: violation.nodes.map((node) => node.target.join(" ")),
  }));
};

for (const path of ["/en", "/uk", "/de/nope", `/overlay/en?player=${ANNA}`]) {
  test(`has no detectable accessibility issues on ${path}`, async ({ page }) => {
    await page.goto(path);
    expect(await violations(page)).toEqual([]);
  });
}

for (const theme of ["light", "dark"]) {
  test(`keeps the builder with a found player readable in the ${theme} theme`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem("faceit-widget/theme", value), theme);
    await page.goto("/en");
    await page.getByRole("searchbox", { name: "FACEIT nickname" }).fill("anna");
    await expect(page.getByText("Found on FACEIT")).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await page.getByRole("tab", { name: "Style" }).click();
    expect(await violations(page)).toEqual([]);
    await page.getByRole("tab", { name: "Motion" }).click();
    expect(await violations(page)).toEqual([]);
    await page.getByRole("tab", { name: "Session" }).click();
    expect(await violations(page)).toEqual([]);
  });
}

test("keeps the settings accessible", async ({ page }) => {
  await page.goto("/en");
  await openSettings(page);
  expect(await violations(page)).toEqual([]);
});

test("can be used with the keyboard alone", async ({ page, browserName }) => {
  await page.goto("/en");
  // Safari moves focus to links with Option+Tab
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

for (const path of ["/en", "/de", "/pt"]) {
  test(`reflows at 320 pixels without scrolling sideways on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

for (const [path, settings] of [
  ["/nl", "Instellingen"],
  ["/de", "Einstellungen"],
] as const) {
  test(`shows every word whole at 360 pixels on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // Words are measured in the page's own typeface, not the fallback before it loads
    await page.evaluate(async () => document.fonts.ready);
    expect(await clippedText(page)).toEqual([]);
    // The clipped words of a tab once it is open
    const clippedOn = async (index: number) => {
      await page.getByRole("tab").nth(index).click();
      return clippedText(page);
    };
    expect(await clippedOn(1)).toEqual([]);
    expect(await clippedOn(2)).toEqual([]);
    expect(await clippedOn(3)).toEqual([]);
    expect(await clippedOn(4)).toEqual([]);
    await openSettings(page, settings);
    expect(await clippedText(page)).toEqual([]);
  });
}

test("keeps the stage tools and open lists accessible", async ({ page }) => {
  await page.goto("/en");
  const stage = page.getByRole("region", { name: "Preview" });
  await stage.getByRole("button", { name: /^Scene/u }).click();
  expect(await violations(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: "Content" }).click();
  expect(await violations(page)).toEqual([]);
});

test("keeps the focused control clear of the sticky tabs and link", async ({ page, browserName }) => {
  await page.goto("/en");
  await page.getByRole("tab", { name: "Content" }).click();
  // Whether most of the focused panel control lies under a sticky bar
  const hidden = () =>
    page.evaluate(() => {
      const focused = document.activeElement;
      if (!focused?.closest("[role='tabpanel']")) return null;
      const box = focused.getBoundingClientRect();
      const bars = [...document.querySelectorAll("aside *")].filter(
        (node) => getComputedStyle(node).position === "sticky",
      );
      return bars.some((bar) => {
        const edge = bar.getBoundingClientRect();
        return Math.min(box.bottom, edge.bottom) - Math.max(box.top, edge.top) > box.height / 2;
      });
    });
  // Safari moves focus to buttons with Option+Tab
  const key = browserName === "webkit" ? "Alt+Tab" : "Tab";
  const steps = await Array.from({ length: 40 }).reduce<Promise<(boolean | null)[]>>(async (previous) => {
    const seen = await previous;
    await page.keyboard.press(key);
    return [...seen, await hidden()];
  }, Promise.resolve([]));
  expect(steps.filter((step) => step === false).length).toBeGreaterThan(10);
  expect(steps.filter(Boolean)).toEqual([]);
});
