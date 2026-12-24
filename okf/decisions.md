---
type: Reference
title: "Decisions"
description: "Design decisions for oriz-personal-me (formerly chirag-me), including the 2026-12-17 grill rounds that move the personal site to oriz.in/me/."
tags: [decisions]
generated: { by: "omp/sap-aic/gpt-6-astra", at: "2026-12-24T00:00:00Z" }
sources:
  - id: mit-owner
    resource: Owner instruction on December 24 2026 to use MIT for all original repositories
    title: Original-code MIT licensing decision
---

# Decisions

## Original-code license (owner, 2026-12-24)

Original code uses MIT. Prose remains CC-BY-4.0. This supersedes the December 17 AGPL choice recorded below without changing that historical record.[^mit-owner]

[^mit-owner]: Owner instruction on December 24, 2026: use MIT for original repositories.

## Standing decisions

- Data is fetched at build time. API snapshots are committed as JSON.
- `build` does not fetch data, so CI and deploy cannot wipe the snapshots.
- The digital twin uses retrieved records verbatim, so stale data shows as stale. The Ask box is model-backed (oz-ai) and may paraphrase.

## Move to the root of chirag127.com (owner decision 2026-12-20)

- The site moves from `oriz.in/me/` to `https://chirag127.com/` with `base: /`, keeping its design. The
  coordinator does the domain switch; `public/_redirects` sends old `/me/*` paths up one level.
- AI features use `@chirag127/oz-ai` from the kit (owner chose oz-ai, not Workers AI).
- The rest of the 2026-12-17 decisions below stand, except the URL, PWA scope and app wrapper URLs.

## Owner pages behind Cloudflare Access (owner approval 2026-12-20, via the coordinator)

- The private parts stop using the oriz.in Firebase login. Cloudflare Access (Google, owner email only) guards
  `/account/*`, `/networth/*` and `/api/me/*`. `/sign-in/` 301s to `/account/`. This replaces the Firebase
  sign-in and the Firestore data paths in the 2026-12-17 decisions below.
- The repo gets its own Worker `oriz-site-me` (Hono, D1 `oriz-me`). Public pages stay static assets.
- This differs from the workspace adapters note (`C:/ws/okf/rules/adapters.md`), which says private routes
  check a Firebase ID token and use no Cloudflare Access. The coordinator approved Access for this site.

## No consent banner, only the Cloudflare beacon (owner, 2026-12-20, via the coordinator)

- The cookie or consent banner, GA4 (and the googletagmanager tag), Clarity, PostHog and the Sentry reporter
  are removed. Only the cookieless Cloudflare Web Analytics beacon stays, loaded with no consent step.
- The beacon is skipped on the Access-protected pages (`/account*`, `/networth*`). Login cookies are fine.
- This replaces the analytics line in the 2026-12-17 decisions below.

## Personal site at oriz.in/me/ (owner decisions 2026-12-17)

- Name and place: the GitHub repo `chirag127/chirag-me` is renamed `chirag127/oriz-personal-me`. GitHub
  refused `oriz-me` and `oriz-me-site` with "name has been retired and cannot be reused". It is a submodule of
  `chirag127/oriz-personal` at `subs/oriz-personal-me`, inside `oriz-site`. The old top-level `C:/ws` submodule
  `repos/own/public/chirag-me` is removed.
- URL: the site is served at `oriz.in/me/` (Astro `base: '/me'`). `me.oriz.in/*`, `chirag127.com/*` and
  `www.chirag127.com/*` get wildcard 301s to the same path under `oriz.in/me/`. The PWA scope is `/me/`, so it
  installs as its own app.
- `oriz.in/personal/` lists Me as its item and links to `/me/`.
- Old repo: port anything `chirag127/chirag127.com` has that oriz-personal-me lacks, then archive that repo and remove
  its `C:/ws` submodule. `chirag127.github.io` and the private `me-site-private-data` stay separate.
- Design: the oriz.in look from oriz-site's own kit copy (`subs/oriz-misc/subs/oriz-kit`), linked as
  `@chirag127/oriz-shell` and `@chirag127/oriz-design`: shadcn/ui, Tailwind v4, Light, Dark and System theme.
  Astro 7, AGPL-3.0-or-later, pnpm (like every oriz child).
- Hosting: built and deployed by oriz-site like the other children. The old Pages project `oriz-me` no longer
  exists. The GitHub Pages mirror (`mirror.oriz.in`) is dropped.
- Sign-in: the oriz.in Firebase project through `@chirag127/auth`, Google plus email link. Email links go
  through one shared Worker `oriz-auth` (kit template), sending with Resend from the `oriz.in` domain. Clerk
  and the old Firebase project are removed. Bookmarks start fresh.
- Net worth: owner-only. The numbers live in Firestore under `users/{ownerUid}/` and are shown after sign-in.
  Nothing goes into the public build.
- Personal pages stay public with a flag per page (2026-12-10 decision kept).
- Analytics: the oriz fleet GA4, Microsoft Clarity, PostHog and Cloudflare Web Analytics IDs, with the same
  consent gate as oriz.in. No ads. The kit Sentry error reporter starts after consent.
- App wrappers: `package-android.yml` and `package-windows.yml` stay and point at `https://oriz.in/me/`.
