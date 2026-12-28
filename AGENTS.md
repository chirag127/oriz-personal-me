# oriz-personal-me: agent guide

## Commands

Run in `.`; commands come from `package.json`.

- Install: `pnpm install`.
- dev: `pnpm run dev`.
- build: `pnpm run build`.
- typecheck: `pnpm run typecheck`.
- test:unit: `pnpm run test:unit`.
- preview: `pnpm run preview`.

## Ownership

- This scope is `subs/oriz-personal/subs/oriz-personal-me` inside the ORIZ family.
- Repository knowledge: [okf/index.md](./okf/index.md).
- Family instructions: [oriz-site AGENTS.md](../../../../AGENTS.md).
- Workspace standards: [C:/ws/AGENTS.md](../../../../../../../../AGENTS.md).
- Parent bundle: [okf/index.md](../../okf/index.md).
- Put implementation details and review lessons in the owning repository bundle. Work in the child first, then update parent Git pointers bottom-up.

## Rules

- Keep `main` as the default branch and preserve linear history; short-lived topic branches may prepare a PR without an already-open PR. Branch permission does not authorize publishing, worktrees, destructive commands, or switching a shared checkout with unrelated work. Use conventional commits and noreply identity; run betterleaks and the identity grep before every authorized push.
- Base path is `/`. Internal links and fetches are root-relative. `pnpm test:base` fails on any `/me/` prefix or `oriz.in/me` in `dist/`. Old URLs are handled by `public/_redirects`.
- Design: oriz-kit shell and theme only (shadcn/ui, Tailwind v4, Light, Dark and System). The kit packages are vendored tarballs in `vendor/` (copied from oriz-kit); never edit or push the kit from here, ask the ORIZ coordinator.
- Colours: text uses kit tokens (`--foreground`, `--muted-foreground`, `--primary`). No hex text colours.
- AI: `src/lib/ai.ts` wraps `@chirag127/oz-ai` for the twin and the Ask box. Client side only, no keys.
- Owner access: Cloudflare Access (Google, owner email only) on `/account/*`, `/networth/*` and `/api/me/*`. No Firebase and no browser sign-in. `worker/` (Hono) checks the `Cf-Access-Jwt-Assertion` token again on every `/api/me/*` request: RS256 against the team certs, `iss`, `aud` = `ACCESS_AUD`, `exp`, email = `OWNER_EMAIL`.
- Net worth and bookmarks are owner-only rows in D1 `oriz-me` (`migrations/`). Never put figures in the repo or the build. `scripts/upload-networth.mjs <file-outside-repo>` writes net worth with `wrangler d1 execute --remote`.
- Analytics: only the cookieless Cloudflare beacon (`src/lib/beacon.ts`), on public pages, with no consent banner. Never on `/account*` or `/networth*`. No GA4, Clarity, PostHog, Sentry or ads (owner, 2026-12-20).
- Public repo: never commit private data (contact sheets, salary, credentials, raw account dumps, location history).
- Deploy: this repo has its own Worker `oriz-site-me` (`wrangler.jsonc`: assets from `dist/`, Worker code only for `/api/*`, D1 binding `DB`). Deploy with `pnpm run worker:deploy` (build, then `wrangler deploy`). The coordinator deploys.
- OKF: modify or delete notes in place, never deprecate, never create `log.md`.
- Keep credentials out of tracked files. Preserve existing child work. Do not create CLAUDE.md or log.md.
