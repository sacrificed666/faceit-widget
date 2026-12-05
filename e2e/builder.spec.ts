import { expect, test, type Page } from "@playwright/test";

const ANNA = "0b7d1c2e-5a4f-4e3b-9c8d-000000000001";

// The widget on the stage
const stageWidget = (page: Page) =>
  page.getByRole("region", { name: "Preview" }).getByRole("article", { name: "FACEIT widget" });

// Finds anna in the builder
const findAnna = async (page: Page) => {
  await page.goto("/en");
  await page.getByRole("searchbox", { name: "FACEIT nickname" }).fill("anna");
  await expect(page.getByText("Found on FACEIT")).toBeVisible();
};

test("finds a player and makes a link that keeps the look", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your FACEIT stats on stream");
  await expect(page.getByText("Sample stats", { exact: true })).toBeVisible();
  await expect(page.getByText("Find your FACEIT profile first: the link is made for it.")).toBeVisible();

  await findAnna(page);
  await expect(page.getByText("Live stats", { exact: true })).toBeVisible();
  await expect(stageWidget(page)).toContainText("anna");
  await expect(stageWidget(page)).toContainText("#812 EU");

  await page.getByRole("button", { name: "Esports" }).click();
  await expect(page.getByRole("button", { name: "Esports" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("tab", { name: "Content" }).click();
  await page.getByRole("group", { name: "Layout" }).getByText("Line", { exact: true }).click();
  await page.getByRole("textbox", { name: "Title" }).fill("!elo");
  await page.getByRole("button", { name: "Headshots" }).click();
  await page.getByRole("tab", { name: "Style" }).click();
  await page.getByRole("group", { name: "Kits" }).getByText("Neon", { exact: true }).click();

  const link = page.getByRole("textbox", { name: "Link for the browser source" });
  await expect(link).toHaveValue(new RegExp(`/overlay/en\\?player=${ANNA}&layout=line&theme=dark&fill=solid`, "u"));
  await expect(link).toHaveValue(/pattern=grid&opacity=90&border=accent&shadow=glow&radius=6/u);
  await expect(link).toHaveValue(/stats=kd,adr,rating,hs/u);
  await expect(link).toHaveValue(/label=%21elo$/u);
  await expect(page.getByText(/\d+ × \d+ px$/u)).toBeVisible();

  await page.reload();
  await expect(page.getByRole("searchbox", { name: "FACEIT nickname" })).toHaveValue("anna");
  await page.getByRole("tab", { name: "Style" }).click();
  await expect(page.getByRole("group", { name: "Kits" }).getByRole("radio", { name: "Neon" })).toBeChecked();
});

test("shows the widget on a map, on the stream frame and close up", async ({ page }) => {
  await findAnna(page);
  const stage = page.getByRole("region", { name: "Preview" });
  await expect(stage.getByRole("button", { name: "HUD" })).toHaveAttribute("aria-pressed", "true");
  await stage.getByRole("button", { name: "Scene Dust II" }).click();
  await stage.getByRole("option", { name: "Anubis" }).click();
  await stage.getByRole("button", { name: /^Place on the screen/u }).click();
  await stage.getByRole("option", { name: "Bottom right" }).click();
  // Whether the widget sits whole in the frame, near its bottom right corner
  const inCorner = async () => {
    const frame = await stage.locator("[class*='screen']").first().boundingBox();
    const widget = await stageWidget(page).boundingBox();
    if (!frame || !widget) return false;
    const right = frame.x + frame.width - (widget.x + widget.width);
    const bottom = frame.y + frame.height - (widget.y + widget.height);
    return right >= 0 && bottom >= 0 && right < frame.width / 10 && bottom < frame.height / 10;
  };
  await expect.poll(inCorner).toBe(true);
  await stage.getByRole("group", { name: "View" }).locator("label").filter({ hasText: "Close-up" }).click();
  await stage.getByRole("group", { name: "Zoom" }).locator("label").filter({ hasText: "150%" }).click();
  await expect(stageWidget(page)).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("region", { name: "Preview" }).getByRole("button", { name: "Scene Anubis" }),
  ).toBeVisible();
});

test("explains a nickname FACEIT does not know", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("searchbox", { name: "FACEIT nickname" }).fill("ghost");
  await expect(page.getByText("No FACEIT player is called ghost. Check the letter case.")).toBeVisible();
  await page.getByRole("searchbox", { name: "FACEIT nickname" }).fill("oldtimer");
  await expect(page.getByText("oldtimer has not played CS2 on FACEIT yet.")).toBeVisible();
});

test("shapes the look through the tabs", async ({ page }) => {
  await findAnna(page);
  await page.getByRole("tab", { name: "Style" }).click();
  await page.getByRole("group", { name: "Fill" }).getByText("Glass").click();
  await page.getByText("Oswald", { exact: true }).click();
  await page.getByRole("tab", { name: "Motion" }).click();
  await page.getByRole("button", { name: /^Entrance/u }).click();
  await page.getByRole("option", { name: "Slide" }).click();
  await page.getByRole("tab", { name: "Session" }).click();
  await page.getByRole("group", { name: "Count from" }).getByText("Today").click();
  const link = page.getByRole("textbox", { name: "Link for the browser source" });
  await expect(link).toHaveValue(/fill=glass/u);
  await expect(link).toHaveValue(/font=oswald/u);
  await expect(link).toHaveValue(/entrance=slide/u);
  await expect(link).toHaveValue(/count=today/u);
});

test("refuses a seventh stat and says why", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("tab", { name: "Content" }).click();
  await page.getByRole("button", { name: "Current streak" }).click();
  await page.getByRole("button", { name: "Kills, assists and deaths" }).click();
  await page.getByRole("button", { name: "Rating 1.0" }).click();
  await expect(page.getByText("Six stats are picked. Remove one to pick another.")).toBeVisible();
  await page.getByRole("button", { name: "Remove K/D ratio" }).click();
  await page.getByRole("button", { name: "Rating 1.0" }).click();
  await expect(page.getByRole("list", { name: "Stats" })).toContainText("Rating 1.0");
});

test("plays a match on the stage", async ({ page }) => {
  await page.goto("/en");
  await expect(stageWidget(page)).toContainText("3 wins");
  await page.getByRole("button", { name: "Win", exact: true }).click();
  await expect(stageWidget(page)).toContainText("4 wins");
  await page.getByRole("button", { name: "Start over" }).click();
  await expect(stageWidget(page)).toContainText("3 wins");
});

test("loads a link pasted back in", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("tab", { name: "Session" }).click();
  await page.getByText("Edit a link you already have").click();
  await page
    .getByRole("textbox", { name: "Widget link" })
    .fill(`http://localhost/overlay/de?player=${ANNA}&layout=column&theme=light`);
  await expect(page.getByRole("searchbox", { name: "FACEIT nickname" })).toHaveValue("anna");
  await page.getByRole("tab", { name: "Content" }).click();
  await expect(page.getByRole("group", { name: "Layout" }).getByRole("radio", { name: "Column" })).toBeChecked();
  await expect(
    page.getByRole("region", { name: "Preview" }).getByRole("article", { name: "FACEIT-Widget" }),
  ).toBeVisible();
});
