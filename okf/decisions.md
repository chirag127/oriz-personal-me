---
type: Reference
title: "Decisions"
description: "Design decisions for oriz-personal-me (formerly chirag-me), including the 2026-12-17 grill rounds that move the personal site to oriz.in/me/."
tags: [decisions]
generated: { by: "omp/sap-aic/gpt-6-astra", at: "2027-01-02T00:00:00Z" }
sources:
  - id: mit-owner
    resource: Owner instruction on December 24 2026 to use MIT for all original repositories
    title: Original-code MIT licensing decision
  - id: static-owner
    resource: Authorized personal static-architecture assignment on 2027-01-02
    title: Independent Firebase browser access and Cloudflare static assets only
  - id: governance
    resource: /content-governance.md
    title: Separate projects, dataset-version grants and irreversible browser disclosure policy
  - id: static-source
    resource: Local wrangler.jsonc, package.json, src/lib/auth-client.ts, src/lib/private-artifact.ts, firestore.rules and scripts/prepare-private-artifact.mjs
    title: Current static hosting and browser grant source
---

# Decisions

This reference preserves historical decisions while stating which later decisions supersede them. Source implementation is not a deployment receipt; no cloud provisioning, live rule enforcement or production cutover is verified here.

## Independent personal Firebase and static assets (current, 2027-01-02)

- Use independent `chirag127-com` Firebase Auth and Firestore on Spark for personal browser identity, membership and exact dataset/version recipient grants. There is no oriz.in SSO, shared account/grant or automatic identity linking. Sign-in and membership alone do not grant dataset access.[^static-owner][^governance]
- Encrypt approved bounded datasets locally with independent version keys; retrieve recipient keys through project-specific Firestore Rules and decrypt in the authorized browser. Never deliver a master key. Revocation cannot recall retained keys/plaintext; independent rotation protects new versions only.[^governance]
- Cloudflare serves static assets only, without dynamic Worker or D1 requirements. This supersedes the 2026-12-20 Access/Hono/D1 design, the earlier low-usage Worker/D1 allowance, and the 2026-12-17 shared Firebase/email-link Worker design. Public-page analytics remain cookieless Cloudflare only; private/authentication surfaces have no analytics, and ads remain prohibited.[^static-owner][^governance]
- Local source implements static configuration, browser grant retrieval, rules and offline encryption. Cloud provisioning, deployed rules, live grants, ciphertext publication and cutover remain unverified. The current manifest retains `worker:dev` and `worker:deploy`; their names do not require dynamic execution.[^static-source]
- Preserve remote databases, private originals, quarantine and schema evidence. Source retirement does not authorize migration, uploads, ciphertext publication, billing upgrades or deletion; these require their own authorization and applicable preservation gates.[^static-owner][^governance]

See [architecture](architecture.md), [commands](commands.md) and [content governance](content-governance.md) for current boundaries.

[^static-owner]: Authorized assignment dated 2027-01-02 selecting independent personal Firebase on Spark, local encryption and Cloudflare static assets only; preserve remote databases and private evidence.
[^governance]: Owning content-governance concept preserves owner policy sources for independent projects, browser disclosure, classification, minimization and retention.
[^static-source]: Local implementation/configuration inspection only, not evidence of cloud provisioning, runtime validation or a deployed cutover.

## Original-code license (owner, 2026-12-24)

Original code uses MIT. Prose remains CC-BY-4.0. This supersedes the December 17 AGPL choice recorded below without changing that historical record.[^mit-owner]

[^mit-owner]: Owner instruction on December 24, 2026: use MIT for original repositories.

## Standing decisions

- Public data refresh is separate from the build. API snapshots are committed as JSON.
- `build` does not fetch data, so CI and deploy cannot wipe the snapshots.
- The digital twin uses retrieved records verbatim, so stale data shows as stale. The Ask box is model-backed (oz-ai) and may paraphrase.

## Move to the root of chirag127.com (owner decision 2026-12-20)

- The site moves from `oriz.in/me/` to `https://chirag127.com/` with `base: /`, keeping its design. The
  coordinator does the domain switch; `public/_redirects` sends old `/me/*` paths up one level.
- AI features use `@chirag127/oz-ai` from the kit (owner chose oz-ai, not Workers AI).
- The rest of the 2026-12-17 decisions below stand, except the URL, PWA scope and app wrapper URLs.

## Owner pages behind Cloudflare Access (owner approval 2026-12-20, via the coordinator)

Historical, superseded by the 2027-01-02 independent Firebase/static-assets decision above. Retained as the earlier approval, not current deployment instructions.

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

Historical: later sections supersede the URL/scope, license, analytics, hosting and shared-authentication choices below. Preserve this record without treating earlier removal or restart decisions as fresh authorization to delete data.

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
