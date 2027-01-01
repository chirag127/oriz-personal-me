---
type: Reference
title: "Commands"
description: "pnpm scripts for oriz-personal-me and what healthy output looks like."
tags: [commands, pnpm]
generated: { by: "omp/sap-aic/gpt-6-astra", at: "2027-01-02T00:00:00Z" }
sources:
  - id: manifest
    resource: Local package.json and firebase.json
    title: Current manifest command names and local Firestore emulator configuration
  - id: preparation
    resource: Local scripts/prepare-private-artifact.mjs
    title: Offline dataset-version encryption entrypoint
  - id: historical-output
    resource: Commands concept recorded on 2026-12-22 with outputs dated 2026-12-20
    title: Preserved historical command observations, not current verification
---

# Commands

This reference describes local commands, not a current test receipt or cloud validation. Run from this repository. The manifest remains authoritative for script names; historical output below must not be used as a current acceptance baseline.[^manifest][^historical-output]

## Current commands

- `pnpm install`: installs this repository's dependencies; installation requires authorization.
- `pnpm run dev`: starts Astro development; `pnpm run preview` serves the built output on port 4321.
- `pnpm run typecheck`, `pnpm run test:unit`, `pnpm run test:e2e`: the manifest's type, unit and browser checks. No current passing counts are asserted here.
- `pnpm run build`: generates public AI context and runs the static Astro build; it does not refresh feeds.
- `pnpm run test:base`: checks `dist` for obsolete `/me/` and `oriz.in/me` references.
- `pnpm run fetch-data`: refreshes public snapshots; this is distinct from `build`.
- `pnpm run worker:dev`: retained manifest name for Wrangler local static-assets serving on port 8791 after a build; it is not a private API or Access-token test.
- `pnpm run worker:deploy`: retained manifest name for `pnpm build && wrangler deploy`; coordinator authorization is required. The static-assets architecture needs no dynamic Worker, D1 migration or Worker secret template.[^manifest]
- `node scripts/prepare-private-artifact.mjs --input <absolute-external-json> --output-dir <existing-absolute-external-directory> --dataset <dataset-id> --version <new-version>`: approved offline preparation only; writes separate ciphertext and private grant material outside the repo, without publication or grant administration.[^preparation]

Firebase Auth and Firestore are independent personal-project browser services. Local emulator configuration exists in `firebase.json`; running an emulator or deploying rules is not evidence of production provisioning. See [architecture](architecture.md) and [content governance](content-governance.md) for access and preservation boundaries.[^manifest]

## Historical observations (superseded baseline)

The prior note recorded the following as verified on 2026-12-20 on Windows with pnpm 12.28.0 and Node 26. Preserve them as historical observations only: counts, Access/D1 API tests, the no-Firebase expectation, removed migration commands and the external kit budget command do not describe the current architecture. They have not been rerun for this documentation update.[^historical-output]

- `pnpm install`: `Done in ... using pnpm v12.28.0`. The esbuild build script is allowed in `pnpm-workspace.yaml`.
- `pnpm typecheck`: `Result (126 files): 0 errors`.
- `pnpm test:unit`: `tests 52, pass 52` (oz-ai client, feeds, Access JWT checks, /api/me/* on node:sqlite,
  upload and migration scripts, redirects, beacon paths).
- `pnpm build`: `80 page(s) built ... Complete!`.
- `pnpm test:base`: `check-base OK: 107 files, no /me/ prefix and no oriz.in/me.`
- `pnpm test:e2e`: `26 passed` (page smoke, theme, no trackers, no net worth figures, no Firebase, no consent banner or Google tag, no beacon on owner pages, owner widgets on
  401 and 200, no precache of owner pages, base and canonical, Ask box, axe at 390 and 1280 px in light and
  dark on eight pages including /account/ and /networth/).
- `pnpm worker:dev` after a build: wrangler dev on port 8791; `/api/me/*` without a header gives 401 JSON.
- `pnpm db:migrate:local` / `pnpm db:migrate:remote`: apply `migrations/` to D1 `oriz-me`.
- JS budget: `node ../../../oriz-misc/subs/oriz-kit/scripts/check-budget.ts dist --budget-kb=220 --base=/`
  gives `budget OK: 80 pages; JS max 4.4 KB of 220 KB`.
- `pnpm fetch-data` refreshes `public/data/*.json`. Keyed feeds skip when their key is unset.

[^manifest]: Current locally inspected package.json scripts and firebase.json; script names are preserved pending any separately authorized naming change.
[^preparation]: Locally inspected offline preparer, whose CLI requires explicit external paths and a new dataset version; no preparation was performed for this note.
[^historical-output]: Existing Commands concept generated on 2026-12-22; retained without converting its prose verification claim into a human verification event.
