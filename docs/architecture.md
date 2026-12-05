# 🏗️ Architecture

## 🧱 Layers

| Layer         | Holds                                                 | May import           |
| ------------- | ----------------------------------------------------- | -------------------- |
| 🧭 `app`      | Routes, layouts, route handlers and metadata files    | Everything below     |
| 🪟 `widgets`  | The header, the footer and the error screen           | `features`, `shared` |
| 🧩 `features` | `builder`, `widget`, `player`, `settings`, `seo`      | `shared`, each other |
| 🧱 `shared`   | The FACEIT client, i18n, styles, UI parts and helpers | Nothing above it     |

Oxlint enforces the direction with `no-restricted-imports` overrides in `.oxlintrc.json`.

## 🔄 Data flow

```mermaid
sequenceDiagram
  participant OBS as 🎥 OBS browser source
  participant Overlay as /overlay/[locale]
  participant API as /api/players/[id]
  participant FACEIT as FACEIT Data API
  OBS->>Overlay: load the link (static shell)
  loop every 30 seconds
    Overlay->>API: fetch the snapshot
    API->>FACEIT: profile, 100 matches, region and country ranking
    FACEIT-->>API: JSON (cached for 20 s)
    API-->>Overlay: snapshot (CDN keeps it 15 s)
    Overlay->>Overlay: continue the session in localStorage, build the view, draw
  end
```

- 🧾 **The snapshot** (`features/player/api/loader.ts`) is the profile, the region and country rankings and the latest 5v5 matches, each with its HLTV 1.0 rating. Rankings are extras: when they fail, the rest still arrives.
- 🧮 **The view** (`features/widget/model/view.ts`) turns a snapshot, the settings and the session into what one widget draws: level progress, Challenger, the latest results and the chosen averages with their tones.
- ⏱️ **The session** (`features/widget/model/session.ts`) lives in the browser of OBS, one per player and mode, and continues while matches and the widget stay within the chosen break, or for the day. It keeps the place in the region it began with and the ELO after every change, for the places won and the session chart.
- 🎛️ **The settings** (`features/widget/model/settings.ts`) are read from and written to the link with validation and defaults, so every link stays readable.
- 👥 **The team** (`features/team/model/team.ts`) reads and writes a team link, sorts up to five snapshots by ELO and works out each player's today and the team average; the team widget draws them in the panel of a widget (`features/widget/ui/Widget/shell.ts`), so kits and the look apply to it unchanged.
- 📅 **The day** (`features/report/model/day.ts`) finds the local midnight of the streamer's time zone, today's matches and the one-line chat reply; the card of the day (`features/report/ui/DayCard.tsx`) draws the same numbers as a picture.

## 🛰️ FACEIT client

`shared/api/faceit.ts` keeps the key on the server (`server-only`), limits itself to ten requests a second, retries 429 and 5xx answers three times with a short backoff, treats 404 as null and caches answers in the Next.js data cache: 20 seconds for live numbers, 60 for lookups and 300 for the key check.

## 🖼️ Rendering

| Route                         | How it renders                                                                         |
| ----------------------------- | -------------------------------------------------------------------------------------- |
| `/[locale]`                   | Prerendered per language; the builder is a client component over the server shell      |
| `/overlay/[locale]`           | Prerendered static shell per language with its own root layout and no site chrome      |
| `/api/players`                | On demand; CDN keeps a lookup for a minute                                             |
| `/api/players/[id]`           | On demand; CDN keeps a snapshot for 15 seconds                                         |
| `/[locale]/team`              | Prerendered per language; the team builder is a client component over the server shell |
| `/overlay/[locale]/team`      | Prerendered static shell per language under the overlay layout                         |
| `/api/team`                   | On demand; CDN keeps the players of a team for 15 seconds                              |
| `/[locale]/chat`              | Prerendered per language; the chat page is a client component over the server shell    |
| `/api/chat`                   | On demand plain text for chat bots, one answer per `kind`; CDN keeps it for 30 seconds |
| `/api/card`                   | On demand PNG of the day drawn with `next/og`; CDN keeps it for a minute               |
| `/healthz`, `/healthz/faceit` | On demand, never cached                                                                |

The overlay has its own root layout with a transparent page and no colour scheme, so OBS sees through it. The builder's preview draws the same `Widget` component, in the widget's own language, from catalogs the server passes in.
