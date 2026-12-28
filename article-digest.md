# Résumé evidence and review limits

The current résumé is `resume/cv.md`. Legacy résumé assets are retained outside `public`; they are historical sources, not the current résumé. Employment and education are self-reported from `src/data/profile.ts` and the original résumé variants. No employer, university, or certification issuer attestation was performed.

## Public GitHub review

On 2026-12-28 the public repository endpoint was paginated through all 369 records (100 + 100 + 100 + 69, then an empty page). Metadata identified 310 non-forks, 59 forks, and 133 archived repositories. This is an inventory, not proof of personal authorship of every repository.

Public authored-PR search returned 396 records, retrieved over four pages and an empty fifth page, with `incomplete_results: false`. Of these, 211 were merged into repositories outside the chirag127 namespace and 31 into own-namespace repositories. These counts include integration work and automation; they are not counts of unique independently implemented features. Selected actual diffs were inspected for 14 PRs, 13 of which were in the merged inventory. No upstream tests or benchmarks were executed during this review.

Inventory sources:
- https://api.github.com/users/chirag127/repos?type=owner&sort=full_name&per_page=100&page=1 (and pages 2–5)
- https://api.github.com/search/issues?q=is%3Apr%20author%3Achirag127&per_page=100&page=1&sort=created&order=asc (and pages 2–5)

## Project evidence

- BookmarkMind: https://github.com/chirag127/bookmark-mind-bs-ext — public, non-archived. Provider adapter, categorization, snapshot restoration and settings-export tests were inspected. Local reliability work is distinct from published repository evidence; no live provider or personal bookmark testing is claimed.
- Publish Everywhere: https://github.com/chirag127/publish-everywhere — public, non-archived; the former OmniDistribute API URL resolves to this repository. Commit `183c113ef075a751ee3324bd2bbc835b932c42e4` supports exclusive-temporary-file/flush/rename checkpoint writes and stopping on corrupt state or failed saves. No circuit-breaker or unconditional delivery guarantee is claimed.
- Agent Plugins: https://github.com/chirag127/agent-plugins — public, non-archived. Commit `fdf05b91621b671fbc55aabf5df45f495892797b` supports the TypeScript generator and validation/regeneration checks. Eight own plugin source repositories are registered; third-party catalog entries are not original authorship claims. Native OMP catalog integration preserves existing runtime paths and is separate from Claude-layout generation.
- YouTube AI Navigator: https://github.com/chirag127/youtube-ai-navigator-bs-ext and https://github.com/chirag127/youtube-ai-navigator-userscript — both public and non-archived. Extension tree includes Gemini clients and HTTP/rate-limit infrastructure. No live Gemini/YouTube interoperability was tested.
- Olivia: https://github.com/chirag127/olivia — archived. `src/olivia/core/speech.py` contains faster-whisper, sounddevice and pyttsx3/SAPI5 integration. Local transcription requires available model files; other skills may access the network.
- sponsorblock-ai: https://github.com/chirag127/sponsorblock-ai — archived. Training, classifier, inference and submission modules plus tests/notebook exist. No accuracy, successful training, or API submission is asserted.
- Clear-Thought: https://github.com/chirag127/Clear-Thought-MCP-server — archived. Commit `ff2aaaaae051c6c54c37cc7f337bbebdcacf6c47` supports 12 SDK tool registrations and session-based Streamable HTTP alongside stdio. This does not prove sole authorship of pre-existing tools.
- ORIZ: https://github.com/chirag127/oriz-site — public umbrella repository.
- Portfolio Lab: https://github.com/chirag127/oriz-portfolio-lab — current inspected implementation is TypeScript/Astro/React, not the older résumé's Python/SciPy description. No validated returns or enforced sleeve-allocation constraints are claimed.
- Market-data repositories: https://github.com/chirag127/oriz-money-ipo, https://github.com/chirag127/oriz-money-mmi, https://github.com/chirag127/oriz-money-nifty-signal, and https://github.com/chirag127/fii-dii-activity-api. These are verified canonical public repositories; schedules, delivery, data accuracy and investment performance were not tested.

## Selected merged contribution sources

The résumé links the exact PRs below. Actual patches—not just titles—were inspected. PR attribution identifies the submitter, not sole manual authorship. Test additions describe repository content, not tests run during this account review.

- Screenpipe: https://github.com/screenpipe/screenpipe/pull/5114 — bounded speaker backfill CTE/window update; reference/query-plan/concurrent-writer regressions. https://github.com/screenpipe/screenpipe/pull/4876 — parameter-bound batched retention deletion.
- Orca: https://github.com/stablyai/orca/pull/46771 — transcript recovery after a burst beyond the recovery window, SQLite/fake-timer regression.
- OpenCode: https://github.com/anomalyco/opencode/pull/65441 — cancellation before draining buffered events or terminal completion.
- Paseo: https://github.com/getpaseo/paseo/pull/10433 — stale terminal-disposer identity guard.
- OpenCode Workflows: https://github.com/rphang/opencode-workflows/pull/22 — opt-in retries, fresh sessions, bounded backoff and usage/history accounting.
- SkillOpt: https://github.com/microsoft/SkillOpt/pull/128 — completion-token configuration and explicit temperature omission.
- OpenWhispr: https://github.com/OpenWhispr/openwhispr/pull/3676 — terminating archive failures; https://github.com/OpenWhispr/openwhispr/pull/3682 — platform propagation and PID-less termination fallback.
- ScreenMind: https://github.com/ayushh0110/ScreenMind/pull/33 — path/filename confinement and existing-PIN protection.
- DSH Free Search: https://github.com/DDDMUC/dsh-free-search/pull/183 — configurable endpoints, citation extraction, URL normalization and sanitized errors.
- OmniRoute: https://github.com/cheaper-inference/OmniRoute/pull/6440 — request coalescing and short-lived model-catalog cache; https://github.com/cheaper-inference/OmniRoute/pull/20756 — error-message corrections.
- Career Ops: https://github.com/career-ops-hq/career-ops/pull/9393 — script/style closing-tag matching and three regressions; disclosed AI assistance.
- AdGuard: https://github.com/AdguardTeam/AdguardFilters/pull/93898 — site-specific extended-CSS filter.

## Explicit exclusions

Per the user's request, the current résumé omits rag-lens, agent-forge, deploy-kit, go-vault, Stochastic-Thinking and tutoring. agent-forge returned public API 404 and was absent from the inventory; that does not distinguish private from deleted. Skills were narrowed to those connected to existing employment records or reviewed source/contributions. Removed broad finance credentials, advanced ML/DevOps catalogs, stale stars, unsupported impact figures, private contacts/cities, rates and internal corporate inventories. Archived projects are labeled archived. Open or closed-unmerged PRs are not presented as merged.

## Use

`resume/cv.md` uses Career Ops' plain-Markdown résumé convention. Select that path explicitly; do not use the legacy archive as the current source. No cloud upload, deployment, application submission, provider access or certification attestation is implied.
