# oriz-personal-me

Chirag Singhal's personal site: work, a media library and life stats. Part of oriz.in.

- Live: https://chirag127.com/ (served at the root, Astro `base: /`).
- Old addresses `oriz.in/me/*` and `me.oriz.in/*` redirect (301) to the same page on chirag127.com.
- Installable as its own app (PWA scope `/`).

## What it does

- **Work:** career (with SAP CPQ strengths), projects, skills, education, certifications and honours, open
  source, writing (oriz.in and DEV feeds), resume (PDF, Typst source and a printable HTML page).
- **Library:** music, movies, TV, anime, manga, books, gaming, videos, podcasts and an activity feed.
- **Me:** now, story, timeline, values, goals, gear, coding activity, journal, health, digital twin, FAQ.
- Data from about 30 public APIs is fetched on a schedule into `public/data/*.json`. The build only reads
  these snapshots, so there is no runtime backend.

## Tech

- Astro 7 static output with React 19 islands and Tailwind v4.
- Look and layout from oriz-kit (`@chirag127/oriz-shell`, `@chirag127/oriz-design`): shadcn/ui with a Light,
  Dark and System theme that is applied before the first paint.
- Sign-in with the shared oriz.in Firebase project (`@chirag127/auth`): Google, or an email link.
- Net worth is owner-only: it is read from Firestore after sign-in and is never in the build.
  `scripts/upload-networth.mjs` writes it from a JSON file kept outside the repo.
- AI (digital twin, home Ask box) uses `@chirag127/oz-ai`: free keyless providers, client side, no keys.
- Cloudflare Web Analytics (cookieless). GA4, Microsoft Clarity and PostHog load only after consent. No ads.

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

oriz-site builds this repo (`scripts/sites.mjs`) and serves `dist/` at the root of chirag127.com. There is no
separate Worker or Pages project in this repo.

## License

Code AGPL-3.0-or-later (see [LICENSE](LICENSE)). Prose CC-BY-4.0.
