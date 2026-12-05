import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ANNA = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";

test("gives a line for each chat command with the answer the bot will give", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/chat");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("FACEIT commands for your Twitch chat");
  await page.getByRole("searchbox", { name: "FACEIT nickname" }).fill("anna");
  const commands = page.getByRole("region", { name: "Commands" });
  await expect(commands.getByRole("textbox", { name: "Line to send for command 1" })).toHaveValue(
    new RegExp(`^!addcom !elo \\$\\(urlfetch http://localhost:\\d+/api/chat\\?player=${ANNA}&lang=en&tz=`, "u"),
  );
  await expect(commands.getByText(/^anna, last match: /u)).toBeVisible();
  await expect(commands.getByText(/^anna: 2,450 ELO, level 10 · #812 EU/u).first()).toBeVisible();
  const violations = await new AxeBuilder({ page }).analyze();
  expect(violations.violations.map((violation) => violation.id)).toEqual([]);
});

test("answers each chat command in one line", async ({ request }) => {
  const last = await request.get(`/api/chat?player=${ANNA}&lang=en&tz=UTC&kind=last`);
  expect(await last.text()).toMatch(/^anna, last match: \w+ \d+:\d+, (won|lost) · K\/A\/D \d+\/\d+\/\d+ · ADR /u);
  const rank = await request.get(`/api/chat?player=${ANNA}&lang=uk&kind=rank`);
  expect(await rank.text()).toMatch(/^anna: .* ELO, рівень 10 · № 812 EU/u);
});
