---
type: Reference
title: "Commands"
description: "pnpm scripts for oriz-personal-me and what healthy output looks like."
tags: [commands, pnpm]
generated: { by: "omp/gemini-4-carbon", at: "2026-12-22T20:00:00Z" }
---

# Commands

Verified 2026-12-20 on Windows with pnpm 12.28.0 and Node 26.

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
