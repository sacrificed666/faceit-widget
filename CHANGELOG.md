# 📜 Changelog

All notable changes to FACEIT Widget are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html). How versions are cut is described in [docs/releases.md](./docs/releases.md).

## [Unreleased]

## [1.0.0] - 2026-12-05

The first release, written from scratch.

### Added

- 🧩 A FACEIT CS2 widget for OBS and Streamlabs in eight layouts: card, column, tile, bar, badge, pill, chips and a plain text line, on a transparent page.
- 🗂️ Nineteen presets in four groups, each a whole design drawn live with the player's own numbers over the stage's map; point at one to try it on the stage, pick one at random and undo a pick.
- 🛠️ A builder like a small design tool: a panel with Presets, Content, Style, Motion and Session tabs that scrolls with the page, and a stage that stays in view.
- 🗺️ A stage that shows the widget at its true share of a 1080p stream in one of eight places, over thirteen real map pictures from the Counter-Strike Wiki, a studio, daylight, a green screen or the streamer's own screenshot, under a HUD laid out like the one in Counter-Strike 2, with the map's own round radar; or close up at 100% and 150%.
- 🎨 Twelve kits and a look of your own: theme, five fills and opacity, six patterns, five edges, five shadows, corner radius, spacing, dividers, accent, background, text, win and loss colours, avatar shape, level mark, progress as a bar or steps, ELO size, eleven typefaces with Cyrillic, capitals, size, the place in the source and a title.
- 📈 A session from the stream start or from midnight, with a chosen break of 1 to 8 hours and a new session by a double click through Interact, the places won in the region and a chart of the ELO along the session.
- 🎯 An ELO goal with what is left, and a card after every match with the result, the ELO won or lost, the map, the score and the K/A/D.
- 👥 A team builder on its own page and a team widget for up to five players, as a table, cards or compact lines, with the team average, today's record, the latest results and stats, served by `/api/team`.
- 💬 A chat page with five commands for the Twitch chat (`!elo`, `!today`, `!last`, `!stats`, `!rank`) for Nightbot, StreamElements, Fossabot and Streamlabs Cloudbot, each read as one line from `/api/chat`, and a card of the day as a PNG from `/api/card`.
- 🏆 The region ranking with a Challenger mark, the country ranking, the level progress, the latest 3, 5 or 10 results as bars, W and L or dots, and the last match with its map, score and K/A/D.
- 🔢 Up to six stats in your order out of K/D, ADR, headshots, win rate, K/R, kills, Rating 1.0, MVPs, K/A/D, the streak and the best map, averaged over the last 10 to 100 5v5 matches, coloured and rotating if you like.
- 🎞️ Five entrances, counting figures and a flash of the result after a match; buttons on the stage play a win or a loss to show it.
- 🔗 The size of the browser source, measured with the widest figures a stream may reach, a copy button and a way to paste an old link back in.
- ✂️ The broadcast look of FACEIT Stats on every page: panels, buttons and fields with cut corners, titles in heavy italic capitals, small capitals for labels, tabs and navigation, an orange bar under what is chosen and picker lists that open over everything.
- 🌍 The builder and the widget in ten languages, each chosen on its own, with correct plurals and numbers, and a language list with flags.
- 🔒 A server-side FACEIT client with a shared cache, a rate limit, short retries, checked ids and nicknames and answers that never carry the key.
- 🩺 Health checks for the app and for the FACEIT key, a security contact, a sitemap, robots rules, share images and structured data.
- 🧪 Unit tests with Vitest, browser tests with Playwright against a mock FACEIT API, axe and Lighthouse budgets, checks for clipped words on small phones, Docker images for development, staging and production, and CI, CodeQL, release, monitor and screenshot workflows.

[Unreleased]: https://github.com/sacrificed666/faceit-widget/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/sacrificed666/faceit-widget/releases/tag/v1.0.0
