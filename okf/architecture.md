---
type: Architecture
title: "Architecture"
description: "How chirag127.com is built, styled, signed in and deployed (after the 2026-12-20 move to the root)."
tags: [astro, architecture, data]
generated: { by: "omp/sap-aic/gpt-6-astra", at: "2027-01-02T00:00:00Z" }
sources:
  - id: license
    resource: https://github.com/chirag127/oriz-personal-me/blob/main/LICENSE
    title: Original-code MIT license
  - id: presentation
    resource: Consumer package.json, pnpm-workspace.yaml, src/layouts/Layout.astro and src/styles/global.css
    title: Canonical vendored presentation and explicit analytics opt-out
  - id: static-source
    resource: Local wrangler.jsonc, package.json, src/lib/auth-client.ts, src/lib/private-artifact.ts, firestore.rules and scripts/prepare-private-artifact.mjs
    title: Static hosting, independent browser identity, grant retrieval and local encryption source
  - id: static-owner
    resource: Authorized personal static-architecture assignment on 2027-01-02
    title: Independent chirag127-com Firebase on Spark and static Cloudflare assets only
---

# Architecture

This concept describes local source, not verified cloud state. The selected architecture uses Cloudflare static assets and the independent `chirag127-com` Firebase project on Spark for browser Auth and Firestore grant reads; no dynamic Worker, D1 or oriz.in SSO is required. Provisioning, deployed rules, live grants, ciphertext publication and production cutover remain unverified.[^static-owner][^static-source]

Publication and private-data handling remain governed by [content governance](content-governance.md); historical alternatives and their supersession are retained in [decisions](decisions.md).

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
  `PUBLIC_ME_CF_BEACON` (`src/lib/beacon.ts`), on public pages only, never on private or authentication surfaces.
  No consent banner, no GA4, Clarity, PostHog or Sentry; `@chirag127/consent` and `@chirag127/errors` are gone.
  `Layout.astro` explicitly passes `analytics={false}` to the shared PageFrame. `astro.config.mjs` also blanks
  the shared `PUBLIC_CF_BEACON`, `PUBLIC_POSTHOG_*` and ads env names. Only the leaf's path-gated beacon
  can render; there is no consent or ads integration.[^presentation]
- Identity: `src/lib/auth-client.ts` uses browser Firebase Auth through the shared auth package, but only
  the independent personal project supplies accounts and permissions. Shared code does not mean SSO,
  shared grants or automatic identity linking. Missing configuration or sign-in grants no private access.[^static-owner][^static-source]
- Authorization: Firestore membership at `members/{uid}` is enrollment, not a dataset grant. The browser
  reads `access/{uid}/datasets/{datasetId}` and the exact recipient key at
  `keys/{datasetId}/versions/{version}/recipients/{uid}`. Security Rules restrict these reads to the
  intended authenticated member and dataset/version grant; clients cannot administer membership,
  grants or keys. Bookmarks use restricted `users/{uid}/settings/bookmarks` documents.[^static-source]
- Private datasets: `scripts/prepare-private-artifact.mjs` encrypts a bounded approved JSON dataset version
  locally with explicit input/output paths outside the repository. It produces separate ciphertext and
  private grant material without publishing or administering grants. Browser code retrieves the grant,
  fetches its same-origin `/private-artifacts/` envelope and decrypts the exact dataset/version locally.
  Public ciphertext requires separate publication approval; plaintext, private grants and recovery keys
  never enter the public repo/build. No browser master key is permitted.[^static-source][^static-owner]
- Revocation stops future authorized reads, not retained keys or plaintext. New versions require independent
  keys withheld from revoked recipients. Avoid persistent application-managed caching of protected reads;
  do not claim this prevents deliberate recipient retention. Preserve remote databases, private originals,
  quarantine and schema evidence; the cutover authorizes no deletion.[^static-owner]
- Kit packages: vendored tarballs in `vendor/` (`oriz-theme`, `oriz-astro`, and the core/browser/search/ui
  dependency closure). Local file overrides resolve the closure without a sibling kit checkout; Vite
  deduplicates React and React DOM. `oz-ai` stays at 3.0.0, unchanged by this presentation migration.[^presentation]
  Dependabot ignores `@chirag127/*` (`.github/dependabot.yml`). Paths outside the repo made every Dependabot
  job fail with `path_dependencies_not_reachable`.
- Content ported from the old chirag127.com repo lives in `src/data/profile.ts` and `src/lib/feeds.ts`.
- Deploy: `wrangler.jsonc` configures `dist/` as static assets for `chirag127.com`, with no Worker entrypoint
  or D1 binding. It retains `html_handling: auto-trailing-slash` and `not_found_handling: 404-page`.
  The manifest currently names its build-and-deploy command `pnpm run worker:deploy`; that historical
  name does not imply dynamic execution. Only an authorized coordinator deploys. No Cloudflare Access
  Worker secrets or `.dev.vars` template are required. Configuration is not proof of live deployment.[^static-source]

[^static-source]: Local source inspection of the listed hosting, browser access, rules and encryption files; no cloud validation or runtime verification is asserted.
[^static-owner]: Authorized assignment dated 2027-01-02: independent personal Firebase Auth/Firestore on Spark, local encryption, Cloudflare static assets only, no Worker/D1 or SSO requirement, and preservation of remote/private evidence.
