import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const ANNA = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";
const BOHDAN = "0b7d1c2e-5a4f-4e3b-9c8d-000000000002";

// Axe violations of a page, each with the elements it found
const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).analyze()).violations.map((violation) => ({
    rule: violation.id,
    targets: violation.nodes.map((node) => node.target.join(" ")),
  }));

test("makes a link for a team of two and shows it live on a transparent page", async ({ page }) => {
  await page.goto("/en");
  const nav = page.getByRole("navigation", { name: "Builders" });
  await expect(nav.getByRole("link", { name: "Team" })).toHaveAttribute("href", "/en/team");
  await page.goto("/en/team");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your whole team on stream");
  await expect(page.getByText("Sample stats", { exact: true })).toBeVisible();

  await page.getByRole("searchbox", { name: "Player 1" }).fill("anna");
  await page.getByRole("button", { name: "Add a player" }).click();
  await page.getByRole("searchbox", { name: "Player 2" }).fill("Bohdan");
  await page.getByRole("group", { name: "Layout" }).getByText("Cards", { exact: true }).click();
  const link = page.getByRole("textbox", { name: "Link for the browser source" });
  await expect(link).toHaveValue(new RegExp(`/overlay/en/team\\?players=${ANNA},${BOHDAN}&team=row&`, "u"));
  await expect(page.getByText(/\d+ × \d+ px$/u)).toBeVisible();

  await page.goto(await link.inputValue());
  const widget = page.getByRole("article", { name: "FACEIT team" });
  await expect(widget).toContainText("anna");
  await expect(widget).toContainText("Bohdan");
  await expect(widget).toContainText("Team average");
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
});

test("keeps the team builder accessible with players found", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/team");
  await page.getByRole("searchbox", { name: "Player 1" }).fill("anna");
  await expect(page.getByText("Live stats", { exact: true })).toBeVisible();
  expect(await violations(page)).toEqual([]);
  await page.getByRole("tab", { name: "Style" }).click();
  expect(await violations(page)).toEqual([]);
});

test("answers the team route with every player it finds", async ({ request }) => {
  const reply = await request.get(`/api/team?players=${ANNA},${BOHDAN}`);
  expect(reply.status()).toBe(200);
  const body: unknown = await reply.json();
  expect(body).toMatchObject({ members: [{ id: ANNA }, { id: BOHDAN }] });
  expect((await request.get("/api/team?players=nope")).status()).toBe(400);
});
