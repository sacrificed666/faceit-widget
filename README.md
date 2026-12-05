# 🔶 FACEIT Widget

[![CI](https://github.com/sacrificed666/faceit-widget/actions/workflows/ci.yml/badge.svg)](https://github.com/sacrificed666/faceit-widget/actions/workflows/ci.yml)
[![CodeQL](https://github.com/sacrificed666/faceit-widget/actions/workflows/codeql.yml/badge.svg)](https://github.com/sacrificed666/faceit-widget/actions/workflows/codeql.yml)

A free **FACEIT CS2** overlay for OBS and Streamlabs, with a builder that works like a small design tool: nineteen presets drawn with your own numbers, a side panel of settings, and a stage that shows the widget at its true size on a stream frame over a real map picture, with a game HUD or your own screenshot. Copy one link into a browser source and the widget follows your matches by itself, counts the session's ELO, wins and losses and refreshes every 30 seconds. Built with Next.js 16, React 19 and TypeScript 7, in ten languages, accessible, light or dark.

**[🌐 Live demo](https://widget.sacrificed.me)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./docs/images/builder-dark.jpg" />
  <img src="./docs/images/builder-light.jpg" alt="The builder with a found player, the live preview and the widget link" />
</picture>

<p align="center">
  <img src="./docs/images/widget-classic.png" alt="The Classic preset: a card with the level, the ELO, the places, the session and four stats" height="200" />
  <img src="./docs/images/widget-neon.png" alt="The Neon preset: a card on a grid with a cyan edge and coloured stats" height="200" />
  <img src="./docs/images/widget-tile.png" alt="The Level tile preset: a gold tile with a large ELO and a step per level" height="200" />
</p>

<p align="center">
  <img src="./docs/images/widget-esports.png" alt="The Esports preset: a carbon bar with the last match, three stats and the region ranking" height="64" />
</p>

## ✨ Highlights

- 🧩 **Nineteen presets**: whole designs in four groups (cards, bars, compact and text), drawn live with your numbers over the stage's map and checked on the brightest maps; point at one to try it on the stage, click to take it, undo or shuffle
- 🗺️ **A stage like your stream**: the widget at its true share of a 1080p frame in one of eight places, over thirteen real map pictures, a studio, daylight, a green screen or your own screenshot, under a HUD laid out like the one in Counter-Strike 2, with the map's own radar, to see what it covers; or close up at 100% and 150%
- 🧱 **Eight layouts**: card, column, tile, bar, badge, pill, chips and a plain text line, each growing with its figures so nothing ever leaves the panel
- 🎨 **Twelve kits**: Classic, Glass, Neon, Paper, Clean, Arena, Tech, Ember, Frost, Royal, Mono and Retro
- 🖌️ **Every detail of the look**: five fills with any opacity, six patterns, five edges including a side stripe, five shadows, corner radius, spacing, dividers, your own accent, background, text, win and loss colours, a round, rounded or square avatar, the level as a ring, plate or disc, the progress as a bar or steps, three ELO sizes, eleven typefaces with Cyrillic and labels in capitals or not
- 📈 **A session that counts itself**: the ELO change, wins and losses since the stream began or since midnight, the places won in the region and a small chart of the ELO; a break you choose starts a new one, or a double click through Interact in OBS
- 🎯 **An ELO goal and a card after every match**: what is left to 3000 or any goal, and for a few seconds after a match the result, the ELO won or lost, the map, the score and the K/A/D
- 👥 **A team widget**: a page of its own for up to five players as a scoreboard, cards or compact lines, with the team average, today's record and stats, in the same kits and look
- 💬 **Commands for the Twitch chat and a card of the day**: a page of five commands (`!elo`, `!today`, `!last`, `!stats`, `!rank`) for Nightbot, StreamElements, Fossabot or Streamlabs Cloudbot, each showing the answer it gives, and a picture of today's matches to share after the stream
- 🏆 **Places, form and the last match**: the region ranking with a Challenger mark, the country ranking with its flag, the level progress, the latest 3, 5 or 10 results as bars, W and L or dots, and the map, score and K/A/D of the last match
- 🔢 **Up to six stats in your order**: K/D, ADR, headshots, win rate, K/R, kills, HLTV Rating 1.0, MVPs, K/A/D, the streak and the best map, averaged over 10 to 100 matches, coloured green and red if you like, rotating every few seconds in small layouts
- 🎞️ **Calm motion**: five entrances, counting figures and one flash of the result after a match; try a win or a loss on the stage before going live
- 📏 **A size for OBS that never cuts**: measured with the widest figures a stream may reach, and a link you can paste back in to edit
- 🌍 **Ten languages** for the builder and the widget, each chosen on its own, with correct plurals and numbers
- 🔒 **Nothing secret in the link**: only the public player id and the look; the API key never leaves the server
- ♿ **Accessible**: WCAG AA contrast, ARIA tabs, listboxes and switches, native radios and sliders, checked with axe in every build, and every word whole down to 360 pixels

## ⚛️ Front-end

![TypeScript](https://skillicons.dev/icons?i=ts)
![Next.js](https://skillicons.dev/icons?i=nextjs)
![React](https://skillicons.dev/icons?i=react)
![SASS](https://skillicons.dev/icons?i=sass)

## 🧰 Tooling

![Node.js](https://skillicons.dev/icons?i=nodejs)
![Vitest](https://skillicons.dev/icons?i=vitest)
![GitHub Actions](https://skillicons.dev/icons?i=githubactions)
![Docker](https://skillicons.dev/icons?i=docker)
![Vercel](https://skillicons.dev/icons?i=vercel)

TypeScript 7 · Oxlint · Oxfmt · Vitest 5 · Testing Library · Playwright · axe · Lighthouse · React Compiler · Cache Components · CodeQL

## 🚀 Quick start

Requires **Node.js 24** or newer (26, the newest line, is recommended in `.nvmrc`) and a server-side key for the FACEIT Data API.

```bash
npm ci
cp .env.example .env
npm run dev
```

🛠️ Or with `make`, which lists every command with `make help`:

```bash
make setup                   # packages, .env from .env.example, the test browsers and the Git hooks
make dev                     # the dev server
make dev-mock                # the dev server against the mock API, no key needed
```

Fill in `FACEIT_API_KEY` in `.env`, then open `http://localhost:3000`, which redirects to your browser's language.

> [!IMPORTANT]
> Use a **server-side** key from the [FACEIT developer portal](https://developers.faceit.com). Client-side keys are rejected, see the [FAQ](./docs/faq.md).

```bash
npm run check                # lint, format check, type check and unit tests in one go
npm run test:e2e             # browsers, accessibility and Lighthouse against a mock FACEIT API
npm run build && npm start   # production build
```

🐳 The same app runs in Docker, with an overlay for every environment, see [Deployment](./docs/deployment.md#-docker):

```bash
docker compose -f compose.yaml -f docker/development.yaml up --watch   # or: make dev-up
```

## 📚 Documentation

| Guide                                           | Topics                                                     |
| ----------------------------------------------- | ---------------------------------------------------------- |
| 🏁 [Getting started](./docs/getting-started.md) | API key, environment variables, scripts and project layout |
| ✨ [Features](./docs/features.md)               | The builder, the layouts and every option of the widget    |
| 🎥 [OBS and Streamlabs](./docs/obs.md)          | Adding the widget, sizes, sessions and troubleshooting     |
| 🔗 [Widget links](./docs/links.md)              | Every parameter of the overlay address                     |
| 🏗️ [Architecture](./docs/architecture.md)       | Layers, data flow, FACEIT client, caching and rendering    |
| 🎨 [Design system](./docs/design.md)            | Tokens, themes, the widget's own palette and motion        |
| 🌍 [Localization](./docs/i18n.md)               | Languages, addresses, plurals and adding a language        |
| ♿ [Accessibility](./docs/accessibility.md)     | Semantics, keyboard, contrast modes and screen readers     |
| 🔎 [SEO](./docs/seo.md)                         | Metadata, share images, sitemap and structured data        |
| 🛡️ [Security](./docs/security.md)               | API key, headers, validation and supply chain              |
| 🧪 [Testing](./docs/testing.md)                 | Unit and browser tests, the mock API, axe and Lighthouse   |
| 🚀 [Deployment](./docs/deployment.md)           | CI, Vercel, Docker, self-hosting and caching               |
| 🏷️ [Releases](./docs/releases.md)               | Versions, branches, the changelog and environments         |
| 🤝 [Contributing](./docs/contributing.md)       | Workflow, code style and commit conventions                |
| ❓ [FAQ](./docs/faq.md)                         | Common questions                                           |

## 📌 Good to know

- 🔤 **Nicknames are case-sensitive.** Type yours exactly as it appears on FACEIT; the link itself stores the player id, so a later change of nickname keeps it working.
- ⏱️ **The widget refreshes every 30 seconds**, and the server keeps FACEIT answers for about 20 seconds, so a finished match shows up within a minute.
- 🎮 **Only 5v5 matches count**, up to the last 100.
- 🍪 **Nothing is tracked.** The builder keeps its choices in your browser, the widget keeps its session in OBS, and the only cookie remembers the language you picked.

> [!NOTE]
> Data comes from the FACEIT Data API. This project is not affiliated with FACEIT.

## ✍️ Author

**[Illia Movchko](https://github.com/sacrificed666)**

## 🙏 Credits

- **[FACEIT Data API](https://docs.faceit.com/docs/data-api/data)**: players, matches and rankings
- **[country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons)**: country and language flags, served by the app itself
- **[Lucide](https://lucide.dev)**: the shapes behind some of the interface icons
- **[Counter-Strike Wiki](https://counterstrike.fandom.com)**: the map pictures and radars of the stage, shown from its image server; the maps belong to Valve
- **[Montserrat](https://github.com/JulietaUla/Montserrat)**, **[Unbounded](https://github.com/googlefonts/unbounded)**, **[Golos Text](https://fonts.google.com/specimen/Golos+Text)**, **[Rubik](https://fonts.google.com/specimen/Rubik)**, **[Oswald](https://fonts.google.com/specimen/Oswald)**, **[Exo 2](https://fonts.google.com/specimen/Exo+2)**, **[Play](https://fonts.google.com/specimen/Play)**, **[Tektur](https://fonts.google.com/specimen/Tektur)**, **[Jura](https://fonts.google.com/specimen/Jura)**, **[Russo One](https://fonts.google.com/specimen/Russo+One)** and **[Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P)**: the typefaces, under the SIL Open Font License

## 📝 License

Licensed under the **[MIT License](https://choosealicense.com/licenses/mit/)**.
