import { test as base } from "@playwright/test";

// A grey pixel in place of a map picture
const PICTURE = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNoaGgAAAMEAYFL09IQAAAAAElFTkSuQmCC",
  "base64",
);

// Tests answer the wiki pictures themselves: the wiki turns CI runners away
export const test = base.extend<{ wikiPictures: null }>({
  wikiPictures: [
    async ({ context }, use) => {
      await context.route("https://static.wikia.nocookie.net/**", (route) =>
        route.fulfill({ contentType: "image/png", body: PICTURE }),
      );
      await use(null);
    },
    { auto: true },
  ],
});

export { expect, type Page } from "@playwright/test";
