# 🧪 Testing

| Layer            | Tool                             | Where                       | Runs in CI |
| ---------------- | -------------------------------- | --------------------------- | ---------- |
| 🧩 Unit          | Vitest 5, Testing Library, jsdom | `src/**/*.test.ts(x)`       | ✅         |
| 🎭 Browser       | Playwright: Chromium and WebKit  | `e2e/*.spec.ts`             | ✅         |
| ♿ Accessibility | axe through Playwright           | `e2e/accessibility.spec.ts` | ✅         |
| 🚦 Performance   | Lighthouse budgets               | `e2e/lighthouse.spec.ts`    | ✅         |
| 📸 Visual        | Playwright screenshots on Linux  | `e2e/visual.spec.ts`        | ✅         |

## 🧩 Unit tests

```bash
npm test                 # watch mode
npm run test:coverage    # once, with the thresholds of vitest.config.ts
```

They cover the FACEIT client (retries, rate limits, 404 and rejected keys), parsing, the loader, the API routes, the settings of a link (reading, writing, defaults and broken values), sessions for a stream and for a day, averages, tones and streaks, kits and presets (each one found again after a trip through a link), the stage and its scenes, every layout and option of the widget, the overlay's polling, session and flash, the builder's store, lookup, tabs, pickers and stage, and every message of every language.

> [!TIP]
> `src/test/setup.ts` gives jsdom a `matchMedia`, a `ResizeObserver`, an `IntersectionObserver` and `scrollIntoView`, mocks `next/link`, `next/image` and `next/navigation`, and clears storage between tests.

## 🎭 Browser tests

`npm run test:e2e` builds the app and starts it on port 3120 next to a mock FACEIT API on port 4020 (`e2e/faceit-api.ts`), so no key is needed. The map pictures of the Counter-Strike Wiki are answered by `e2e/fixtures.ts` with a grey pixel, as the wiki turns CI runners away with 404:

| Nickname      | Behaves as                                |
| ------------- | ----------------------------------------- |
| `anna`        | Level 10, 2450 ELO, #812 in EU, #21 in UA |
| `Bohdan`      | Level 8, 1684 ELO                         |
| `oldtimer`    | A FACEIT account without CS2              |
| anything else | Missing                                   |

The specs find players, start from a preset and shape the widget through every tab, move it around the stream frame on a map, play matches on the stage, check every tab for clipped words at 360 pixels, paste a link back, load the overlay in several layouts and languages, start a session with a double click, check the redirects, the security headers, the API's refusals, metadata, the sitemap and share images, and run axe on every page.

The ports differ from FACEIT Stats and Weather, so their browser tests can run at the same time.

## 🚦 Budgets

Lighthouse runs on `/en` and `/uk` on a desktop and on `/en`, `/en/team` and `/en/chat` on a phone. Each page must score 1 for accessibility, best practices and SEO, at least 0.9 for performance on a desktop and 0.8 on a phone, and stay within its weight: 620 KB on a desktop, 400 KB for the chat page, 420 KB for the builder and 440 KB for the team builder on a phone. The map photos are most of the desktop weight; the builder also carries the navigation and the words of the three pages.

> [!NOTE]
> A desktop opens the presets beside the stage, and every preset is drawn in its own typeface. The previews draw only once they come into view, so a first visit loads the faces of the visible presets alone, in Latin and, on a Cyrillic page, in Cyrillic too, together with one picture of the stage's map from the wiki; that is why a desktop page may weigh more.
