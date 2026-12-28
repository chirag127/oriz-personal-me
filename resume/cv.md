# CV -- Chirag Singhal

**Location:** India
**Email:** hi@chirag127.com
**GitHub:** https://github.com/chirag127
**LinkedIn:** https://www.linkedin.com/in/chirag127/
**Portfolio:** https://chirag127.com

## Professional Summary

Software engineer working across backend development, full-stack applications, and applied AI. Experience supporting SAP CPQ and Lead-to-Cash at Tata Consultancy Services and developing food-commerce software at QRsay.com. Open-source contributions span database operations, asynchronous event handling, transcript recovery, provider compatibility, and regression testing. Personal projects include browser extensions, publishing tools, and agent-plugin generation.

## Work Experience

### Tata Consultancy Services -- India

**Software Engineer**
Jun 2025 - Present

- Support SAP CPQ (Configure, Price, Quote) and Lead-to-Cash workflows, diagnosing configuration, pricing, and quote-lifecycle issues in an Agile team.
- Work with product configuration, bill of materials, pricing, opportunity management, quote information, deal reviews, contracting, provisioning, and cloud order management.
- Build documentation-search tooling using hybrid retrieval for onboarding material.
- Automate pricing and configuration validation with Python and contribute to regression testing and CI/CD workflows.
- Build React dashboards that expose backend configuration state.

### QRsay.com -- Remote

**Software Developer, Full Stack**
Jul 2023 - May 2025

- Built and maintained a food-commerce platform with Python, Node.js, and MongoDB.
- Designed an event-driven order pipeline using Apache Kafka to synchronize orders across outlets.
- Integrated Razorpay payments with HMAC-verified webhooks.
- Worked on database queries, indexing, Redis caching, and modular React components.

## SAP CPQ Competencies

- Product configuration, configurable attributes, compatibility rules, and product hierarchies.
- Pricing rules, quote design, proposal documents, and deal-review workflows.
- Configuration validation, regression checks, Python automation, and API integration.
- Diagnosis of quoting, contracting, provisioning, and Lead-to-Cash workflow issues.

## Projects

### BookmarkMind

**JavaScript, Manifest V3, Browser APIs, Provider Integration**

- Browser extension for bookmark categorization, saved-link chat, and model comparison.
- Uses a shared provider adapter and model-discovery layer, with snapshot restoration for bookmark organization.
- Includes tests for provider adapters and settings-export secrecy.
- Fixed explicitly configured keyless local-provider selection and added offline regression tests for provider ordering, authentication failures, rate-limit cooldown, and fallback.
- [Repository](https://github.com/chirag127/bookmark-mind-bs-ext)

### Publish Everywhere (formerly OmniDistribute)

**TypeScript, Publishing Integrations, State Persistence**

- Markdown publishing tool with platform integrations and retry handling.
- Implemented checkpoint persistence using an exclusive temporary file, flush, and rename rather than overwriting state in place.
- Made corrupt or unreadable state and failed checkpoint saves stop publishing instead of silently starting a fresh run.
- Added regression coverage for interrupted writes, failed replacements, and Blogger publish/update checkpoint failures.
- [Repository](https://github.com/chirag127/publish-everywhere) | [Contribution](https://github.com/chirag127/publish-everywhere/commit/183c113ef075a751ee3324bd2bbc835b932c42e4)

### Agent Plugins

**TypeScript, Code Generation, Plugin Validation**

- Implemented a TypeScript generator and checks for agent-plugin formats, including validation and regeneration checks.
- Organizes eight plugin source repositories for research, code navigation, formatting, build/test workflows, parallel workflows, UI guidance, knowledge tooling, and mixture-of-agents workflows.
- Uses isolated fixtures and fake runners in generator/CI tests.
- [Repository](https://github.com/chirag127/agent-plugins) | [Contribution](https://github.com/chirag127/agent-plugins/commit/fdf05b91621b671fbc55aabf5df45f495892797b)

### YouTube AI Navigator

**JavaScript, Manifest V3, Gemini Integration**

- Browser-extension project for YouTube summaries, transcript/segment navigation, and SponsorBlock integration.
- Contains Gemini clients, HTTP request handling, and rate-limit infrastructure.
- [Browser-extension repository](https://github.com/chirag127/youtube-ai-navigator-bs-ext) | [Userscript repository](https://github.com/chirag127/youtube-ai-navigator-userscript)

### Olivia — Archived

**Python, Speech Recognition, Voice Commands**

- Voice-assistant project with local transcription through faster-whisper, microphone capture through sounddevice, and speech output through pyttsx3/SAPI5.
- Separates speech handling from the assistant command loop; local transcription requires the model to be available on the machine.
- [Repository](https://github.com/chirag127/olivia)

### sponsorblock-ai — Archived

**Python, Classification, Training and Inference Pipelines**

- Sponsor-segment classification project with model architecture, training, inference, and SponsorBlock submission modules.
- Includes inference tests and a ModernBERT training notebook; no accuracy or successful-training metric is claimed.
- [Repository](https://github.com/chirag127/sponsorblock-ai)

### Clear-Thought MCP Server — Archived

**TypeScript, Model Context Protocol, Streamable HTTP**

- Registered 12 structured-thinking tools using the MCP SDK and implemented session-based Streamable HTTP alongside stdio.
- Updated integration-test compatibility for the SDK migration.
- [Repository](https://github.com/chirag127/Clear-Thought-MCP-server) | [Contribution](https://github.com/chirag127/Clear-Thought-MCP-server/commit/ff2aaaaae051c6c54c37cc7f337bbebdcacf6c47)

### ORIZ

**Astro, React, TypeScript, Cloudflare Workers**

- Personal web-tool portfolio with reusable interface packages, browser-side tools, and data-oriented applications.
- [Repository](https://github.com/chirag127/oriz-site)

### Data and Market-Research Projects

- **ORIZ Portfolio Lab:** TypeScript/Astro/React portfolio-allocation interface and financial calculations. [Repository](https://github.com/chirag127/oriz-portfolio-lab)
- **ORIZ IPO:** Python IPO Grey Market Premium collection and ranking tooling. [Repository](https://github.com/chirag127/oriz-money-ipo)
- **ORIZ MMI:** Tickertape Market Mood Index collection and dashboard project. [Repository](https://github.com/chirag127/oriz-money-mmi)
- **ORIZ Nifty Signal:** Python valuation/sentiment research using index valuation inputs. [Repository](https://github.com/chirag127/oriz-money-nifty-signal)
- **FII/DII Activity API:** Python tooling for Indian institutional-flow data. [Repository](https://github.com/chirag127/fii-dii-activity-api)

## Selected Merged Open Source Contributions

### Screenpipe

- Replaced per-segment speaker-backfill queries with a bounded CTE/window-function update and deterministic nearest-speaker selection; added reference-result, query-plan, and concurrent-writer regression coverage. [PR #5114](https://github.com/screenpipe/screenpipe/pull/5114)
- Batched audio-retention deletion into parameter-bound groups within the existing transaction rather than issuing statements per ID. [PR #4876](https://github.com/screenpipe/screenpipe/pull/4876)

### Orca

- Fixed stalled OpenCode transcript polling after bursts exceeding its recovery window, retaining pageable history and subsequent incremental appends. Added SQLite/fake-timer regression coverage. [PR #46771](https://github.com/stablyai/orca/pull/46771)

### OpenCode

- Fixed shared async-event cancellation after source completion so cancelled subscribers do not drain buffered events or receive terminal errors; preserved uncancelled subscribers. [PR #65441](https://github.com/anomalyco/opencode/pull/65441)

### Paseo

- Fixed a terminal lifecycle race where an old disposer could remove a cleared and rebound terminal registration. [PR #10433](https://github.com/getpaseo/paseo/pull/10433)

### OpenCode Workflows

- Implemented opt-in retries with fresh child sessions, capped exponential backoff, cumulative usage accounting, and persisted failed-attempt history while respecting stop and budget conditions. [PR #22](https://github.com/rphang/opencode-workflows/pull/22)

### Microsoft SkillOpt

- Extended the OpenAI-compatible Qwen backend with configurable completion-token fields and explicit temperature omission, with optimizer/target-specific configuration and regressions. [PR #128](https://github.com/microsoft/SkillOpt/pull/128)

### OpenWhispr

- Made Windows archive-extraction failures terminate and reject correctly, with corrupt-archive coverage. [PR #3676](https://github.com/OpenWhispr/openwhispr/pull/3676)
- Fixed cross-platform process termination by propagating platform selection and handling Windows children without a PID. [PR #3682](https://github.com/OpenWhispr/openwhispr/pull/3682)

### ScreenMind

- Hardened agent path/filename handling and prevented unauthenticated replacement of an existing dashboard PIN during setup; added regression coverage. [PR #33](https://github.com/ayushh0110/ScreenMind/pull/33)

### DSH Free Search

- Added configurable OpenAI-compatible search endpoints and model selection, citation extraction, URL normalization, and sanitized failure messages. [PR #183](https://github.com/DDDMUC/dsh-free-search/pull/183)

### OmniRoute

- Added in-flight coalescing and short-lived response caching for model-catalog requests, with tests for shared and distinct request keys. [PR #6440](https://github.com/cheaper-inference/OmniRoute/pull/6440)
- Corrected English-language service/API error messages while preserving status codes and control flow. [PR #20756](https://github.com/cheaper-inference/OmniRoute/pull/20756)

### Career Ops and AdGuard

- Fixed HTML-to-text keyword matching for script/style closing tags with whitespace or attributes and added three regression tests. [Career Ops #9393](https://github.com/career-ops-hq/career-ops/pull/9393)
- Contributed a site-specific extended-CSS annoyance filter. [AdGuard Filters #93898](https://github.com/AdguardTeam/AdguardFilters/pull/93898)

## Skills

- **Languages:** Python, TypeScript, JavaScript, SQL, HTML, CSS.
- **Web development:** React, Astro, Node.js, REST APIs, browser-extension APIs.
- **Data and integrations:** MongoDB, Redis caching, SQL queries, Apache Kafka order flows, Razorpay webhooks.
- **AI tooling:** MCP integration, provider adapters, structured requests, documentation retrieval.
- **Testing and reliability:** Unit and integration tests, mocked providers, asynchronous cancellation, regression testing, state persistence, Git, GitHub, CI/CD.
- **Domain experience:** SAP CPQ configuration, pricing validation, quote lifecycle, and Lead-to-Cash support.

## Education

- **B.Tech, Computer Science and Engineering**, Dr. A.P.J. Abdul Kalam Technical University (AKTU), 2020–2024.
- **CBSE Class XII, Science**, 2020; reported score: 97%.

## Honors and Learning

- B.Tech CSE branch Rank 1 / college topper..
- JEE Advanced 2020: All India Rank 11870.
- Claude Certified Associate — Foundations, Anthropic (2026),
- Udemy Business learning via TCS in Python, MCP, generative AI, machine learning, responsible AI, Agile, and communication.