# 🏁 Getting started

## 📋 Requirements

| Tool              | Version                                              |
| ----------------- | ---------------------------------------------------- |
| 🟢 Node.js        | **24 or newer**; `.nvmrc` pins `26`, the newest line |
| 📦 npm            | 11 or newer (ships with Node 24)                     |
| 🔑 FACEIT API key | A **server-side** key for the FACEIT Data API        |
| 🌐 Browser        | Any evergreen browser                                |

## 🗝️ Getting a FACEIT API key

1. 🧑‍💻 Sign in at [developers.faceit.com](https://developers.faceit.com) with your FACEIT account.
2. 📱 Create an app. Any name works, for example _Stream widget_.
3. 🗝️ Open the app's **API keys** tab and create a key of type **Server side**.
4. 📋 Copy the key into `FACEIT_API_KEY` in `.env` as it is: no quotes and no `Bearer` prefix.

> [!CAUTION]
> Never commit `.env` and never give the key a `NEXT_PUBLIC_` prefix. The key lives only on the server and never reaches a browser or a widget link, see [Security](./security.md).

## 🔑 Environment variables

| Variable            | Required | What it does                                                                                    |
| ------------------- | -------- | ----------------------------------------------------------------------------------------------- |
| 🔑 `FACEIT_API_KEY` | Required | Server-side FACEIT Data API key                                                                 |
| 🌍 `SITE_URL`       | Optional | Public address for canonical links, share images and the sitemap; Vercel's domain is used there |
| 🛰️ `FACEIT_API_URL` | Optional | Base address of the FACEIT Data API; the tests point it at a local mock                         |
| 🔌 `APP_PORT`       | Optional | Docker only: the port on the host, 3000 by default and 3001 for staging                         |

Without a key the app still starts: the builder says the server has no key, and `/healthz/faceit` answers `down`.

## 📦 Install and run

```bash
npm ci
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`, which redirects to your browser's language. `make dev-mock` starts the app against the mock FACEIT API instead, so no key is needed: try the nicknames `anna`, `Bohdan`, `oldtimer` (no CS2) and `ghost` (missing).

### 🐳 In Docker

```bash
docker compose -f compose.yaml -f docker/development.yaml up --watch   # or: make dev-up
```

Set `APP_PORT` in `.env` when port 3000 is taken by another app.

## 📜 npm scripts

| Script                  | What it does                                                     |
| ----------------------- | ---------------------------------------------------------------- |
| `npm run dev`           | 🔥 The Next.js dev server                                        |
| `npm run build`         | 📦 The production build, prerendering every language             |
| `npm start`             | 👀 Serves the production build                                   |
| `npm run typecheck`     | 🧠 Generates the route types and runs TypeScript 7               |
| `npm run lint`          | 🧹 Oxlint with type-aware, React Compiler, a11y and layer rules  |
| `npm run lint:text`     | 🧾 Finds em and en dashes in every text file                     |
| `npm run format`        | 🎨 Formats everything with Oxfmt                                 |
| `npm run test:run`      | 🧪 The unit tests once                                           |
| `npm run test:coverage` | 📊 The unit tests with coverage and its thresholds               |
| `npm run test:e2e`      | 🎭 Browser tests, axe and Lighthouse against the mock FACEIT API |
| `npm run check`         | ✅ Lint, text, format, types and unit tests in one go            |

## 🗺️ Project layout

```text
src/
├── app/                 # 🧭 Routes: the builder, the overlay, the API, health checks and metadata
├── features/
│   ├── builder/         # 🛠️ The builder: store, lookup, kits, tabs, stage and galleries
│   ├── player/          # 👤 FACEIT player: parsing, loading, levels and Rating 1.0
│   ├── widget/          # 🎥 The widget: settings, session, stats, view and the overlay
│   ├── settings/        # ⚙️ Theme and language of the site
│   └── seo/             # 🔎 Metadata, structured data and share images
├── shared/              # 🧱 FACEIT client, i18n, styles, small UI parts and helpers
└── widgets/             # 🪟 Header, footer and error screen
```
