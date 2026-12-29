# oriz-personal-me

Chirag Singhal's personal site: work, a media library and life stats. Part of oriz.in.

- Live: https://chirag127.com/ (served at the root, Astro `base: /`).
- Old addresses `oriz.in/me/*` and `me.oriz.in/*` redirect (301) to the same page on chirag127.com.
- Installable as its own app (PWA scope `/`).

## What it does

- **Work:** career (with SAP CPQ strengths), projects, skills, education, certifications and honours, open
  source, writing (oriz.in and DEV feeds), resume (current Markdown CV and a printable HTML page).
- **Library:** music, movies, TV, anime, manga, books, gaming, videos, podcasts and an activity feed.
- **Me:** now, story, timeline, values, goals, gear, coding activity, journal, health, digital twin, FAQ.
- Data from about 30 public APIs is fetched on a schedule into `public/data/*.json`. The build only reads
  these snapshots, so there is no runtime backend.

## Tech

- Astro 7 static output with React 19 islands and Tailwind v4.
- Look and layout from the canonical oriz-kit packages (`@chirag127/oriz-astro`, `@chirag127/oriz-theme`):
  shadcn/ui with a Light, Dark and System theme that is applied before the first paint. Verified tarballs
  and their presentation dependencies are vendored locally; no sibling kit checkout is needed.
- Owner pages (`/account/`, `/networth/`, pinned pages) sit behind Cloudflare Access. A small Hono Worker
  (`worker/`) serves `/api/me/*` from D1 and checks the Access token on every request.
- Net worth is owner-only and is never in the build. `scripts/upload-networth.mjs` writes it to D1 from a JSON
  file kept outside the repo.
- AI (digital twin, home Ask box) uses `@chirag127/oz-ai`: free keyless providers, client side, no keys.
- Analytics: only Cloudflare Web Analytics (cookieless, no consent banner), on public pages. No Google tag, no ads.

## Develop

See [CONTRIBUTING.md](CONTRIBUTING.md). Short version, the repo installs on its own (kit packages are vendored):

```bash
pnpm install
pnpm typecheck && pnpm test:unit
pnpm build && pnpm test:base
pnpm test:e2e
```

## Configuration

Names only; see `.env.example`. `PUBLIC_*` values ship to the browser by design. Feed keys are build-time CI
secrets for `refresh-data.yml`.

## Deploy

This repo deploys its own Worker `oriz-site-me` (`wrangler.jsonc`) at the root of chirag127.com:
`pnpm run worker:deploy` builds and runs `wrangler deploy`. Static pages are plain assets; only `/api/*` runs Worker code.
Worker secrets: `ACCESS_AUD`, `OWNER_EMAIL` (see `.dev.vars.example`).

## License

Code MIT (see [LICENSE](LICENSE)). Prose CC-BY-4.0.
