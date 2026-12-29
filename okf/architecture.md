---
type: Architecture
title: "Architecture"
description: "How chirag127.com is built, styled, signed in and deployed (after the 2026-12-20 move to the root)."
tags: [astro, architecture, data]
generated: { by: "omp/sap-aic/gpt-6-astra", at: "2026-12-29T00:00:00Z" }
sources:
  - id: license
    resource: https://github.com/chirag127/oriz-personal-me/blob/main/LICENSE
    title: Original-code MIT license
  - id: presentation
    resource: Consumer package.json, pnpm-workspace.yaml, src/layouts/Layout.astro and src/styles/global.css
    title: Canonical vendored presentation and explicit analytics opt-out
---

# Architecture

[^license]: Repository LICENSE specifies MIT for original code.
[^presentation]: Consumer manifests, Layout and global CSS define the canonical presentation dependencies and analytics boundary.

- Data: `scripts/fetch-data.ts` pulls public APIs into `public/data/*.json`. `refresh-data.yml` runs it daily
  and commits the snapshots, which are the source of truth. `pnpm build` never fetches.
- `scripts/build-ai-context.mjs` turns the snapshots into `public/ai/context.json` for the digital twin
  (keyword retrieval in `src/lib/ai.ts`). Record links are root-relative.
- AI: `src/lib/ai.ts` wraps `@chirag127/oz-ai` (`createAiClient`, one shared client per page, loaded on first
  question). `TwinChat.tsx` (floating widget and the /twin/ page) and `AskPortfolio.tsx` both use it. The old
  hand-rolled chain (llm7, OVH, api.g4f.dev) failed on 2026-12-20: 429, 429 and a TLS error.
- `astro.config.mjs`: `site: https://chirag127.com`, `base: /`, static output, PWA with scope `/`. It clears
  `ORIZ_PATH_PREFIX`, so the kit BaseLayout never prefixes canonical URLs. It maps the
  `NEXT_PUBLIC_*` names that oriz-site CI uses to the `PUBLIC_*` names this site reads.
- Layout: `src/layouts/Layout.astro` wraps the kit `PageFrame` (kit `Header` with Light, Dark, System menu
  and Ctrl+K; kit `Sidebar`; kit `Footer` with the MIT line and Privacy, Terms, Cookies links).[^license]
  The sidebar (`aria-label="All pages"`) has one collapsible group per section (Work, Library, Me, Connect)
  from `sidebarGroups()` in `src/lib/nav.ts`; sub-pages show inside their parent page. On phones the groups
  move into the header menu. `public/_redirects` sends `/legal/*` to the shared oriz.in legal pages.
  `src/lib/nav.ts` holds every link. `src/styles/global.css` imports `oriz-theme/globals.css`,
  `oriz-theme/shell.css` and `oriz-astro/sources.css` and maps
  the old class colour names to kit tokens. It must not restyle the header, sidebar or cards.
  Hub link lists (`/work/`, `/connect/`, `/library/`, `/media/`, `/profile/`) use the kit `CardGrid`.
- Analytics (owner, 2026-12-20): only the cookieless Cloudflare beacon, rendered by `Layout.astro` from
  `PUBLIC_ME_CF_BEACON` (`src/lib/beacon.ts`), on public pages only, never on `/account*` or `/networth*`.
  No consent banner, no GA4, Clarity, PostHog or Sentry; `@chirag127/consent` and `@chirag127/errors` are gone.
  `Layout.astro` explicitly passes `analytics={false}` to the shared PageFrame. `astro.config.mjs` also blanks
  the shared `PUBLIC_CF_BEACON`, `PUBLIC_POSTHOG_*` and ads env names. Only the leaf's path-gated beacon
  can render; there is no consent or ads integration.[^presentation]
- Owner access (2026-12-20): Cloudflare Access (team `chirag127.cloudflareaccess.com`, Google, owner email only)
  covers `/account/*`, `/networth/*` and `/api/me/*`. The Firebase sign-in and `@chirag127/auth` are gone.
  `/sign-in/` 301s to `/account/`. The browser calls `/api/me/*` same-origin (`src/lib/me-api.ts`,
  `redirect: 'manual'`, so an Access login redirect reads as 401).
- Worker: `worker/index.ts` is a Hono app; `wrangler.jsonc` runs it first only for `/api/*`. `worker/access.ts`
  verifies the `Cf-Access-Jwt-Assertion` header with WebCrypto (RS256, team certs cached up to an hour, `iss`,
  `aud`, `exp`, `nbf`) and the Worker then requires email = `OWNER_EMAIL`. No token or a bad one: 401. Another
  account or a service token (no email): 403. Writes need a same-origin JSON body.
- Data: D1 `oriz-me`, tables `networth` and `bookmarks` (one row each, JSON text), plain SQL in `migrations/`.
  `worker/store.ts` holds the SQL. Unit tests run it on `node:sqlite` with the same migrations.
- Visitors: the home bookmarks section renders only after `/api/me/bookmarks` answers 200. The PWA does not
  precache `/account/` or `/networth/` (Access answers visitors with a cross-origin redirect).
- Kit packages: vendored tarballs in `vendor/` (`oriz-theme`, `oriz-astro`, and the core/browser/search/ui
  dependency closure). Local file overrides resolve the closure without a sibling kit checkout; Vite
  deduplicates React and React DOM. `oz-ai` stays at 3.0.0, unchanged by this presentation migration.[^presentation]
  Dependabot ignores `@chirag127/*` (`.github/dependabot.yml`). Paths outside the repo made every Dependabot
  job fail with `path_dependencies_not_reachable`.
- Content ported from the old chirag127.com repo lives in `src/data/profile.ts` and `src/lib/feeds.ts`.
- Deploy: own Worker `oriz-site-me` from this repo (`pnpm run worker:deploy`; plain `pnpm deploy` is a pnpm built-in), custom domain `chirag127.com`, same
  `html_handling: auto-trailing-slash` and `not_found_handling: 404-page` as the old oriz-site assets-only deploy.
  Secrets: `ACCESS_AUD`, `OWNER_EMAIL`. Var: `ACCESS_TEAM_DOMAIN`.
