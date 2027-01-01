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
- Data from about 30 public APIs is fetched on a schedule into `public/data/*.json`. The public build only
  reads these snapshots. Private browser features use the separate Firebase services described below.

## Tech

- Astro 7 static output with React 19 islands and Tailwind v4.
- Look and layout from the canonical oriz-kit packages (`@chirag127/oriz-astro`, `@chirag127/oriz-theme`):
  shadcn/ui with a Light, Dark and System theme that is applied before the first paint. Verified tarballs
  and their presentation dependencies are vendored locally; no sibling kit checkout is needed.
- Private pages use browser Firebase Auth in the independent `chirag127-com` project on Spark, not oriz.in
  SSO. Firestore Security Rules restrict membership, per-user bookmarks and recipient-specific grants.
  Signing in or being a member does not itself grant access to a dataset.
- Approved private dataset versions are encrypted locally and decrypted in the authorized browser using
  exact dataset/version keys retrieved from Firestore. Plaintext, private grant files and recovery keys
  stay outside this repository and the build; no master key ships to the browser.
- This architecture is implemented in local source. Firebase provisioning, deployed rules, live grants,
  ciphertext publication and the production cutover remain unverified. No dynamic Worker or D1 is required.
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

See `.env.example`. `PUBLIC_*` values ship to the browser by design, including Firebase web configuration;
never put private owner identity, recipient keys or administrative credentials there. Feed keys are
build-time CI secrets for `refresh-data.yml`. Missing Firebase configuration must not grant private access.

Use `node scripts/prepare-private-artifact.mjs --input <absolute-external-json> --output-dir <existing-absolute-external-directory> --dataset <dataset-id> --version <new-version>`
only for approved local preparation. It produces separate ciphertext and private grant material; it does
not publish assets or administer Firestore grants. Each new version needs an independent key. Revocation
blocks future authorized reads, but cannot recall keys or plaintext already retained by a recipient.

[Content governance](okf/content-governance.md) preserves independent visibility/suitability review,
minimum necessary retention and separate approval for public projections or ciphertext publication.
Existing remote databases, private originals, quarantine and schema evidence must be preserved.

## Deploy

`wrangler.jsonc` configures Cloudflare static assets from `dist/` at the root of chirag127.com, without a
Worker entrypoint, dynamic routes or D1 binding. The current command name remains `pnpm run worker:deploy`:
it builds and runs `wrangler deploy`; the name is historical, not a dynamic Worker requirement. Deployment
requires coordinator authorization. Local configuration does not verify the live domain or cloud state.
There are no Cloudflare Access Worker secrets or `.dev.vars` requirements in this architecture.

## License

Code MIT (see [LICENSE](LICENSE)). Prose CC-BY-4.0.
