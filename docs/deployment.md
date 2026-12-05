# 🚀 Deployment

## ▲ Vercel

1. Import the repository, keep the Next.js preset.
2. Add `FACEIT_API_KEY` for Production and Preview; `SITE_URL` only for a domain other than Vercel's.
3. Point `widget.sacrificed.me` at the project.

`vercel.json` runs the functions in `fra1`, close to the FACEIT API. Previews send `noindex` and closed robots rules.

## 🐳 Docker

| File                      | Purpose                                                        |
| ------------------------- | -------------------------------------------------------------- |
| `docker/Dockerfile`       | Multi-stage: dependencies, dev server, build, non-root runtime |
| `compose.yaml`            | What every environment shares                                  |
| `docker/development.yaml` | Dev server with Compose Watch on `APP_PORT` (3000)             |
| `docker/staging.yaml`     | Production build on 3001, `APP_ENV=staging`, not indexed       |
| `docker/production.yaml`  | Production build on 3000, locked down, logs rotated            |

```bash
make dev-up      # development with hot reload
make stage-up    # staging in the background
make prod-up     # production in the background (asks first)
```

The env file of an environment reaches the build as a BuildKit secret, never a layer, and the runtime image has a health check on `/healthz`.

> [!TIP]
> Another app on port 3000? Put `APP_PORT=3004` (or any free port) in `.env`.

## 🗃️ Caching

| Layer              | Keeps                                                            |
| ------------------ | ---------------------------------------------------------------- |
| Next.js data cache | FACEIT answers: 20 s live numbers, 60 s lookups, 300 s key check |
| CDN (`s-maxage`)   | Snapshots 15 s, lookups 60 s, with stale-while-revalidate        |
| The widget         | The last good numbers while FACEIT does not answer               |

## 📡 Monitoring

The **Monitor** workflow checks the pages listed under `monitor` in `package.json` every hour once the `MONITOR_URL` variable is set, `/healthz/faceit` included, and runs Lighthouse on the live builder every week.

## 🚦 CI

`ci.yml` lints, checks the text, formats, type-checks, runs the unit tests with coverage, builds, runs the browser tests in Chromium with Lighthouse and in WebKit, builds and starts the Docker image, and reviews new dependencies on pull requests. A change to the docs alone skips the heavy jobs.
