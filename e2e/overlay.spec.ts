import { expect, test } from "@playwright/test";

const ANNA = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";
const LOOK =
  "layout=card&theme=dark&accent=level&opacity=85&show=avatar,name,rank,country,progress,session,recent,stats";

test("shows a player live on a transparent page", async ({ page }) => {
  const response = await page.goto(`/overlay/en?player=${ANNA}&${LOOK}&stats=kd,adr&window=20`);
  expect(response?.headers()["x-robots-tag"] ?? "").not.toContain("index");
  const widget = page.getByRole("article", { name: "FACEIT widget" });
  await expect(widget).toContainText("anna");
  await expect(widget).toContainText("2,450");
  await expect(widget).toContainText("#812 EU");
  await expect(widget).toContainText("#21");
  await expect(widget).toContainText("0 wins");
  await expect(widget).toContainText("K/D");
  await expect(widget.getByRole("list", { name: "Last results" }).getByRole("listitem")).toHaveCount(5);
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
});

test("starts a new session on a double click", async ({ page }) => {
  await page.goto(`/overlay/en?player=${ANNA}`);
  await expect(page.getByRole("article", { name: "FACEIT widget" })).toContainText("anna");
  await page.mouse.dblclick(40, 40);
  await expect(page.getByText("New session")).toBeVisible();
  const stored = await page.evaluate((id) => localStorage.getItem(`faceit-widget/session/${id}`), ANNA);
  expect(stored).toContain('"startElo":2450');
});

test("draws every look the link asks for", async ({ page }) => {
  await page.goto(
    `/overlay/en?player=${ANNA}&layout=column&scale=145&radius=0&border=accent&font=unbounded&align=right` +
      "&fx=tint&stats=kd,streak,kad&recent=10&form=letters&label=twitch.tv%2Fanna",
  );
  const widget = page.getByRole("article", { name: "FACEIT widget" });
  await expect(widget).toContainText("twitch.tv/anna");
  await expect(widget).toContainText("K/A/D");
  await expect(widget.getByRole("list", { name: "Last results" }).getByRole("listitem")).toHaveCount(10);
  const box = await widget.boundingBox();
  const width = page.viewportSize()?.width ?? 0;
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeGreaterThan(width - 40);
  expect(Number.parseFloat(await widget.evaluate((element) => getComputedStyle(element).fontSize))).toBeCloseTo(23.2);
});

test("speaks the language of its address", async ({ page }) => {
  await page.goto(`/overlay/pl?player=${ANNA}&layout=badge`);
  const widget = page.getByRole("article", { name: "Widżet FACEIT" });
  await expect(widget).toContainText("0 wygranych");
  await expect(widget).not.toContainText("K/D");
});

test("says what to fix instead of showing nothing", async ({ page }) => {
  await page.goto("/overlay/en");
  await expect(page.getByText("This widget link names no player. Copy it again from the builder.")).toBeVisible();
  await page.goto("/overlay/en?player=0b7d1c2e-5a4f-4e3b-9c8d-00000000dead");
  await expect(page.getByText("FACEIT no longer knows this player. Copy a new link from the builder.")).toBeVisible();
});
