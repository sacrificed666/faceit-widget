import { expect, test } from "@playwright/test";

import { watchProblems } from "./helpers";

const ANNA = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";

test("runs without console errors or policy violations", async ({ page }) => {
  const check = await watchProblems(page);
  await page.goto("/en");
  await page.getByRole("searchbox", { name: "FACEIT nickname" }).fill("anna");
  await expect(page.getByText("Found on FACEIT")).toBeVisible();
  await page.getByRole("button", { name: "Settings" }).click();
  await page.locator("summary", { hasText: "English" }).click();
  await expect(page.locator('img[src="/flags/CZ"]')).toBeVisible();
  // Safari reports requests that a navigation cancels as errors
  await page.waitForLoadState("networkidle");
  await page.goto(`/overlay/uk?player=${ANNA}`);
  await expect(page.getByRole("article", { name: "Віджет FACEIT" })).toBeVisible();
  await check();
});

test("sends the security headers", async ({ request }) => {
  const answers = await Promise.all(["/en", `/overlay/en?player=${ANNA}`].map((path) => request.get(path)));
  for (const answer of answers) {
    const headers = answer.headers();
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["content-security-policy"]).toContain("object-src 'none'");
    expect(headers["strict-transport-security"]).toBe("max-age=63072000; includeSubDomains");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-powered-by"]).toBeUndefined();
  }
});

test("asks FACEIT only about valid nicknames and ids", async ({ request }) => {
  expect((await request.get("/api/players?nickname=a%2Fb")).status()).toBe(400);
  expect((await request.get("/api/players/not-an-id")).status()).toBe(400);
  const answer = await request.get(`/api/players/${ANNA}`);
  expect(answer.headers()["cache-control"]).toContain("s-maxage=15");
  expect(JSON.stringify(await answer.json())).not.toContain("e2e-key");
});
