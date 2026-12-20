---
type: Reference
description: pnpm scripts for oriz-personal-me and what healthy output looks like.
tags: [commands, pnpm]
generated: {by: claude-code, at: 2026-12-17}
---

# Commands

Verified 2026-12-20 on Windows with pnpm 12.28.0 and Node 26.

- `pnpm install`: `Done in ... using pnpm v12.28.0`. The esbuild build script is allowed in `pnpm-workspace.yaml`.
- `pnpm typecheck`: `Result (115 files): 0 errors`.
- `pnpm test:unit`: `tests 12, pass 12` (oz-ai client with a fake network, feeds, net worth upload guards).
- `pnpm build`: `80 page(s) built ... Complete!`.
- `pnpm test:base`: `check-base OK: 115 files, no /me/ prefix and no oriz.in/me.`
- `pnpm test:e2e`: `19 passed` (page smoke, theme, no trackers, no net worth figures, base and canonical,
  Ask box with stubbed providers, axe at 390 and 1280 px in light and dark on six pages).
- JS budget: `node ../../../oriz-misc/subs/oriz-kit/scripts/check-budget.ts dist --budget-kb=220 --base=/`
  gives `budget OK: 80 pages; JS max 4.4 KB of 220 KB`.
- `pnpm fetch-data` refreshes `public/data/*.json`. Keyed feeds skip when their key is unset.
