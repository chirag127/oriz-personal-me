# oriz-personal-me: agent guide

Astro 7 static personal site served at the root of `https://chirag127.com/` (moved from `oriz.in/me/` on 2026-12-20). Repo `chirag127/oriz-personal-me` (renamed from
`chirag-me`; GitHub refused `oriz-me` as a retired name). It is the `subs/oriz-personal-me` submodule of
`chirag127/oriz-personal`, inside `oriz-site`. Workspace rules: `C:/ws/AGENTS.md`. Read `okf/index.md` first.

## Commands

- Install: `pnpm install` (pnpm 12; `pnpm-workspace.yaml` allows the esbuild build script).
- Typecheck: `pnpm typecheck` (TypeScript 6.0.3). Healthy: `0 errors`.
- Unit: `pnpm test:unit`. Healthy: `pass 12`.
- Build: `pnpm build` (AI context + `astro build`; never fetches data). Healthy: `80 page(s) built ... Complete!`.
- Base check: `pnpm test:base` after build. Healthy: `check-base OK`.
- E2E: `pnpm exec playwright install chromium` once, then `pnpm test:e2e`. Healthy: `19 passed`.
- JS budget: `node ../../../oriz-misc/subs/oriz-kit/scripts/check-budget.ts dist --budget-kb=220 --base=/`.
  Healthy: `budget OK: 80 pages`. On Windows run pnpm as `pnpm.cmd`.
- Data refresh: `refresh-data.yml` runs `scripts/fetch-data.ts` on schedule with feed secrets.

## Rules

- Main only, conventional commits, noreply identity. betterleaks and the identity grep before every push.
- Base path is `/`. Internal links and fetches are root-relative. `pnpm test:base` fails on any `/me/` prefix
  or `oriz.in/me` in `dist/`. Old URLs are handled by `public/_redirects`.
- Design: oriz-kit shell and theme only (shadcn/ui, Tailwind v4, Light, Dark and System). The kit packages are vendored
  tarballs in `vendor/` (copied from oriz-kit); never edit or push the kit from here, ask the ORIZ coordinator.
- Colours: text uses kit tokens (`--foreground`, `--muted-foreground`, `--primary`). No hex text colours.
- AI: `src/lib/ai.ts` wraps `@chirag127/oz-ai` for the twin and the Ask box. Client side only, no keys.
- Sign-in: shared oriz.in Firebase project via `@chirag127/auth`. Client keys only (`PUBLIC_*`).
- Net worth is owner-only in Firestore (`users/{uid}/me/networth`). Never put figures in the repo or the build.
  `scripts/upload-networth.mjs <file-outside-repo> --uid <uid>` with `FIREBASE_SERVICE_ACCOUNT` writes it.
- Analytics: GA4, Clarity and PostHog load only after consent (`@chirag127/consent`). No ads.
- Public repo: never commit private data (contact sheets, salary, credentials, raw account dumps, location history).
- Deploy: oriz-site builds and deploys this site (its `scripts/sites.mjs`). No own Worker.
- OKF: modify or delete notes in place, never deprecate, never create `log.md`.
