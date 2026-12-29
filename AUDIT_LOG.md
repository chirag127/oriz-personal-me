# Personal site audit

## Scope and boundaries

Personal-me only. Astro 7.5.2, React islands, Tailwind v4, vendored canonical Oriz theme/Astro packages, pnpm 12.28.0. Existing routes, reviewed résumé, owner authorization, no ads/no consent banner, and public-only Cloudflare beacon remain in place. No deployment, installation, real email submission, or live AI invocation was performed for this audit.

## Discovery and baseline

Captured desktop (1440×900) and mobile (390×844) baselines for `/`, `/work/`, `/work/projects/`, `/work/open-source/`, `/resume/print/`, `/library/`, `/profile/`, and `/connect/contact/`. Measurements found no horizontal overflow. The original port 4339 preview served old built output; audit verification used current Astro source on port 4349. Baseline images are session-local screenshot artifacts, not committed assets.

## Cycle 1 — Homepage hierarchy and accurate snapshot presentation

- [FIXED & VERIFIED] HOME-01: Identity and project/résumé actions now precede feed information. Desktop/mobile screenshots show the primary action without the old oversized feed panel preceding it.
- [FIXED & VERIFIED] HOME-02: Removed decorative waveform and instrument terminology; retained canonical theme tokens and direct section labels.
- [FIXED & VERIFIED] DATA-01: Committed data is labeled as saved snapshots, not current telemetry. Removed the misleading repository-count `+` suffix and build-time Lanyard call.
- [FIXED & VERIFIED] PREVIEW-01: Current source shows a single Oriz Me identity; the duplicated label belonged to stale built output. Shared package code was not changed.
- [FIXED; LIMITED FIXTURE COVERAGE] DATA-02: Homepage consumes ListenBrainz `track_metadata.track_name/artist_name` and the complete `_tmdb.poster` URL. Current home renders successfully; a populated synthetic home-record test was not added.

Verification: current-source home rendered and captured at both requested widths; no horizontal overflow. Later desktop home capture also shows clear primary actions and readable project cards. No claim that stored snapshot counts are fresh.

## Cycle 2 — Portfolio discovery

- [FIXED & VERIFIED] PROJECTS-01: Added search, technology and archive-status filters, live result counts, clear/reset and explicit no-results recovery. URL parameters preserve unrelated query state and support Back/Forward.
- [FIXED & VERIFIED] CONTRIBUTIONS-01: Added contribution search and project filtering while preserving separate pull requests and exact evidence links.
- [FIXED & VERIFIED] PROGRESSIVE-01: All project/contribution links remain visible and ordered without JavaScript. Enhanced controls are revealed only after initialization; hidden cards leave the keyboard sequence.
- [FIXED & VERIFIED] LABELS-01: Separated select labels from option content using explicit `for`/`id` associations after the first browser regression exposed ambiguous accessible names.

Verification: `tests/unit/work-discovery.test.ts` passed (2 tests); `tests/e2e/work-discovery.spec.ts` passed (3 tests, one worker, no retries). Browser screenshots include desktop results and mobile `?q=python&status=archived` showing two results without horizontal overflow. Tests cover trimmed mixed-case queries, combined filters, no results, reset, history, link focus order and no-JavaScript behavior.

## Cycle 3 — Privacy, library contracts and resilience

- [FIXED & VERIFIED] CONTACT-01: Contact fields and submission stay disabled until the handler is installed. No-JavaScript and failed-script cases retain direct email access and do not include restored private field values in native navigation. Enhanced drafts encode input into `mailto:` only; whitespace is rejected.
- [FIXED & VERIFIED] AI-01: Both reusable AI inputs disclose third-party transmission before submission, including floating chat. No consent banner was introduced.
- [FIXED & VERIFIED] LIBRARY-01: Corrected full TMDB poster/backdrop URLs, source-specific book links, per-shelf manga source precedence and explicit manga/anime URLs. Removed misleading aggregate item counts and qualified snapshot/TV-state labels.
- [FIXED & VERIFIED] NAV-01: `/projects/` and `/contact/` aliases open the correct sidebar sections with segment-boundary matching. TV links now say Recently watched and Logged shows.
- [FIXED & VERIFIED] PRINT-01: Print styles use dark ink and links on white even when entered from dark mode. Browser print emulation observed white background and rgb(17,17,17) article/heading text.
- [FIXED & VERIFIED] FIXTURE-01: Isolated React fixture defines `import.meta.env`, matching the value normally supplied by Astro; this repaired its startup failure without changing production behavior.

Verification:
- Final scoped Node run: 12 passed across beacon, contact privacy, library, navigation and work discovery tests.
- Contact privacy browser tests: 2 passed; discovery browser tests: 3 passed.
- Isolated async-state browser test: 1 passed, covering AI disclosure/no pre-submit provider requests, synthetic context handling, bookmark save serialization/rollback and visitor isolation. All provider responses were intercepted.
- Astro check: 135 files, 0 errors, 0 warnings, 19 hints at the completed check. Subsequent narrow home/navigation/snapshot-label corrections received navigation tests and rendered-home proof; the full typecheck was not repeated.
- Independent reviews found no additional patch-introduced consumer defects. These were static reviews, not security certification.

## Visual evidence and limits

Fresh desktop/mobile captures were collected for home, projects, contributions, contact, twin, library hub, reading, manga, movies, TV and printable résumé. All recorded horizontal-overflow measurements were false. Directly inspected captures include desktop/mobile home, desktop/mobile project discovery, and dark-origin print rendering.

Not every modified library subroute has a successful final screenshot at both widths. Later capture batches timed out in Chrome relay; one manifest request reported `ERR_NO_BUFFER_SPACE`. These are recorded verification limits, not hidden as passes. No blanket claim of zero console/network errors, no overlap anywhere, WCAG conformance, exhaustive vulnerability freedom, or production/live-provider correctness is made. Existing PWA and Node deprecation hints remain outside this scoped audit.

## Delivery

Changes remain local for review. This audit did not commit, push or deploy. Temporary audit/fixture servers were stopped and audit browser tabs released. The separate user-requested personal-site preview was left untouched.
