# 🛡️ Security

## 🔑 The API key

- The key is read only on the server (`server-only` guards the client and the loader) and only sent to `open.faceit.com` or the configured mock.
- No answer of the app carries it, and no widget link holds it: a link names only the public player id and the look.
- Logs name the failed FACEIT path and status, never the key.

## 🧭 What the API asks FACEIT

| Route                     | Accepts                                    | Asks FACEIT for                              |
| ------------------------- | ------------------------------------------ | -------------------------------------------- |
| `/api/players?nickname=…` | 2 to 32 letters, digits, dots, dashes, `_` | `players?nickname=…`                         |
| `/api/players/[id]`       | A UUID                                     | The player, its matches and its two rankings |
| `/api/team?players=…`     | Up to five UUIDs, each once                | The same as `/api/players/[id]`, for each    |
| `/api/chat?player=…`      | A UUID, a language, a time zone and a kind | The same as `/api/players/[id]`              |
| `/api/card?player=…`      | A UUID, a language and a time zone         | The same as `/api/players/[id]`              |
| `/healthz/faceit`         | Nothing                                    | `games/cs2`, cached for five minutes         |

Anything else answers `400` without a request to FACEIT, except the chat route, which answers every problem with a short sentence because chat bots print whatever they get. An unknown time zone falls back to UTC. Every path segment is URL-encoded, and no answer ever carries the key.

## 🧱 Headers

Every page sends a Content Security Policy (`default-src 'self'`, images from the FACEIT CDN and the Counter-Strike Wiki's image server for the stage's map pictures and radars, `frame-ancestors 'none'`, `object-src 'none'`), HSTS in production, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy` and a closed `Permissions-Policy`. Flags and icons are sandboxed.

## 🧼 Data

FACEIT answers are parsed field by field: avatars only from the FACEIT CDN over HTTPS, countries as two letters, regions as letters. The widget reads the server's answers the same way before it draws them. The widget title loses control characters and angle brackets, and React escapes everything it renders. A screenshot dropped on the stage becomes a local object address and is never uploaded.

## 📦 Supply chain

Dependencies are pinned in `package-lock.json`, their registry signatures are checked in CI, Dependabot proposes updates with a cooldown, actions are pinned to commit SHAs, and CodeQL scans the code and the workflows.
