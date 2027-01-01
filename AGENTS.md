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
- Before content, previews, hiring or access changes, read [content governance](./okf/content-governance.md); it records approved policy, not an implementation receipt (owner request, 2027-01-02, session `01a2a2b5-063d-759b-a83a-3daccca56881`).
- Family instructions: [oriz-site AGENTS.md](../../../../AGENTS.md).
- Workspace standards: [C:/ws/AGENTS.md](../../../../../../../../AGENTS.md).
- Parent bundle: [okf/index.md](../../okf/index.md).
- Put implementation details and review lessons in the owning repository bundle. Work in the child first, then update parent Git pointers bottom-up.

## Rules

- Keep `main` as the default branch and preserve linear history; short-lived topic branches may prepare a PR without an already-open PR. Branch permission does not authorize publishing, worktrees, destructive commands, or switching a shared checkout with unrelated work. Use conventional commits and noreply identity; run betterleaks and the identity grep before every authorized push.
- Base path is `/`. Internal links and fetches are root-relative. `pnpm test:base` fails on any `/me/` prefix or `oriz.in/me` in `dist/`. Old URLs are handled by `public/_redirects`.
- Design: oriz-kit shell and theme only (shadcn/ui, Tailwind v4, Light, Dark and System). Shared-package changes belong only in their owning extracted packages; never edit vendored tarballs in `vendor/` or patch vendor copies. Coordinate package updates with the ORIZ coordinator.
- Colours: text uses kit tokens (`--foreground`, `--muted-foreground`, `--primary`). No hex text colours.
- AI: `src/lib/ai.ts` wraps `@chirag127/oz-ai` for the twin and the Ask box. Client side only, no keys.
- Owner access: use the independent `chirag127-com` Firebase project on Spark for browser Auth and Firestore membership plus explicit dataset/version grants. Sign-in or membership alone grants no dataset access; Firestore Security Rules enforce recipient scope. No oriz.in SSO, shared accounts/grants, automatic identity linking, dynamic Worker or D1 requirement. Local source implements this architecture; provisioning, deployed rules and live cutover remain unverified.
- Content: classify visibility (public/private), suitability (SFW/age-restricted) and evidence status independently. SFW content may remain private; never infer permission to publish or maturity from another classification. Use accurate topic-specific warnings and compelling, safe previews without exposing private assets or records; distinguish sourced facts from unverified claims.
- Hiring and access requests: use LinkedIn first, ask the requester’s purpose, and do not imply that contacting or signing in grants access. Keep public previews safe and privacy-preserving; authorization remains an explicit owner decision.
- Storage: follow [content governance](./okf/content-governance.md) for minimum necessary private storage: define purpose and field allowlists, measure bytes/rows, and establish quota headroom and retention before ingest; public storage is not unlimited. Avoid duplicate or recomputable derived data, but preserve provenance and original ledger/evidence until backup or replacement is verified and deletion explicitly approved.
- Private data: encrypt approved bounded dataset versions locally with `scripts/prepare-private-artifact.mjs`, using explicit external input/output paths. Keep plaintext, private grants and recovery keys outside the repo/build. Browser decryption uses recipient-specific Firestore key reads; bookmarks use restricted per-user Firestore documents. Publishing ciphertext and administering grants require separate authorization. Preserve remote databases, originals, quarantine and schema evidence; no automatic migration or deletion.
- Analytics: only the cookieless Cloudflare beacon (`src/lib/beacon.ts`), on public pages, with no consent banner. Never on private or authentication surfaces. No GA4, Clarity, PostHog, Sentry or ads (owner, 2026-12-20).
- Public repo: never commit private data or private assets (contact sheets, salary, credentials, raw account dumps, location history); keep private email, records and configuration out of documentation and public builds.
- Deploy: `wrangler.jsonc` configures Cloudflare static assets from `dist/`, without a Worker entrypoint or D1 binding. The current manifest retains `pnpm run worker:deploy` (build, then `wrangler deploy`); its historical name does not imply dynamic code. Only the coordinator deploys when authorized; source configuration is not evidence of a live deployment.
- OKF: update owning concepts in place, preserve historical decisions with explicit supersession, provenance and verification history; never create `log.md`.
- Keep credentials out of tracked files. Preserve existing child work. Do not create CLAUDE.md or log.md.
