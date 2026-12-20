---
type: Architecture
description: How chirag127.com is built, styled, signed in and deployed (after the 2026-12-20 move to the root).
tags: [astro, architecture, data]
generated: {by: claude-code, at: 2026-12-20}
---

# Architecture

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
- Layout: `src/layouts/Layout.astro` wraps the kit `BaseLayout` (theme head script, consent-free Cloudflare
  beacon), kit `Header` (Light, Dark, System menu, Ctrl+K), `MeNav.astro` (three levels: section, group, page with sub-pages; a "Browse all pages" disclosure on phones) and kit `Footer`.
  `src/lib/nav.ts` holds every link. `src/styles/global.css` imports the kit theme and maps the old class
  colour names to kit tokens.
- Privacy: `Privacy.tsx` renders the `@chirag127/consent` banner and loader (GA4, Clarity, PostHog after
  Accept) and starts the `@chirag127/errors` reporter after consent. The kit shell banner is not used, because
  it never enables Clarity.
- Auth: `src/lib/auth.ts` and `Account.tsx` use `@chirag127/auth` with the oriz.in Firebase project.
  Bookmarks are local and sync to `users/{uid}/me/bookmarks`; net worth reads `users/{uid}/me/networth`.
  The kit `firestore.rules` allow each user only their own subtree.
- Kit packages: vendored tarballs in `vendor/` (auth, consent, errors, oriz-design, oriz-shell, oz-ai 3.0.0).
  Dependabot ignores `@chirag127/*` (`.github/dependabot.yml`). Paths outside the repo made every Dependabot
  job fail with `path_dependencies_not_reachable`.
- Content ported from the old chirag127.com repo lives in `src/data/profile.ts` and `src/lib/feeds.ts`.
- Deploy: oriz-site `scripts/sites.mjs` builds this repo and serves `dist/` at the root of chirag127.com.
