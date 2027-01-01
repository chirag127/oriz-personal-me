# Chirag Singhal

**Software Engineer | Full-Stack Applications, Applied AI & SAP CPQ**

India · hi@chirag127.com

[Portfolio](https://chirag127.com/) · [GitHub](https://github.com/chirag127) · [LinkedIn](https://www.linkedin.com/in/chirag127/)

## Professional summary

Software Engineer with experience in Python and Node.js backend development, full-stack applications, and API integrations. Professional work spans SAP CPQ and Lead-to-Cash workflows, food-commerce applications, order synchronization, payment webhooks, and validation automation. Project work includes browser extensions, publishing integrations, documentation retrieval, and model-provider adapters. Open-source contributions focus on concrete reliability problems: asynchronous cancellation, transcript recovery, transactional retention, checkpoint persistence, and cross-platform process cleanup. Combines React and TypeScript interface development with backend diagnosis and targeted regression coverage, with particular attention to failure behavior and maintainable integration boundaries.

## Technical skills

- **Languages:** Python, TypeScript, JavaScript, Java, SQL.
- **Backend and integration:** Node.js, REST APIs, payment webhooks, asynchronous event handling.
- **Data:** PostgreSQL, MongoDB, Redis, query development, indexing, caching.
- **Web and interfaces:** React, Astro, HTML, CSS, browser APIs, browser-extension development, reusable UI components.
- **Cloud and delivery:** AWS, Microsoft Azure, Cloudflare Workers, Git, Docker, GitHub Actions, CI/CD.
- **Applied AI and developer tools:** Large language model (LLM) integrations, generative AI applications, retrieval-augmented generation (RAG), hybrid documentation retrieval, model-provider adapters, Model Context Protocol (MCP), transcript-based applications.
- **Machine learning:** Project experience with classification training and inference modules in the sponsorblock-ai project.
- **Reliability and testing:** Regression testing, isolated test fixtures, asynchronous cancellation, atomic persistence, failure handling, lifecycle cleanup.

## Professional experience

### Tata Consultancy Services — Software Engineer
**June 2025–present · India**

Work on SAP CPQ and Lead-to-Cash workflows, combining Python automation, regression testing, and internal application development.

- Diagnose SAP CPQ configuration, pricing, and quote-lifecycle issues within Lead-to-Cash workflows. Work across the configuration and quoting behavior relevant to reported problems rather than treating interface symptoms in isolation.
- Develop Python automation for pricing and configuration validation, turning repeatable checks into reusable investigation and regression scripts.
- Contribute regression checks and CI/CD workflows around application changes, connecting validation work with the delivery process.
- Build documentation-search tooling using hybrid retrieval for onboarding material, making relevant technical guidance searchable.
- Build React dashboards that expose backend configuration state through a web interface for configuration analysis and validation.

### QRsay.com — Software Developer, Full Stack
**July 2023–May 2025 · Remote**

Built and maintained food-commerce software across Python and Node.js services, MongoDB data access, and React interfaces.

- Developed backend and frontend functionality for food-commerce workflows, working across service integrations, application data, and modular interface components.
- Developed a Kafka-based order pipeline to synchronize orders across outlets, connecting order-processing flows through event-based integration.
- Integrated Razorpay payments with HMAC-verified webhooks, implementing payment-event handling with verification of incoming webhook signatures.
- Worked on database queries and indexing alongside Redis caching, addressing data-access behavior within the application backend.
- Built and maintained modular React components as part of the same full-stack application, connecting frontend behavior with backend services and stored data.

## Selected projects

### Oriz — Web interfaces and browser tools
[Website](https://oriz.in/) · [Repository](https://github.com/chirag127/oriz-site)

- Built web tooling with Astro, React, TypeScript, and Cloudflare Workers, spanning browser tools and data applications.
- Worked on reusable UI packages for the site's interfaces, keeping shared presentation and interaction components separate from individual tools.

### chirag127.com — Personal Platform & Knowledge Hub
[Website](https://chirag127.com/) · [Repository](https://github.com/chirag127/oriz-personal-me)

- Built a personal platform and knowledge hub with Astro, React, and TypeScript on Cloudflare Workers, bringing professional work, personal interests, and activity into one site.
- Unified career information and a resume with searchable project and contribution directories, connecting professional experience with software projects and open-source work.
- Organized a media library spanning books, music, film, TV, anime, and manga, alongside a personal timeline and interests.
- Built coding and activity dashboards from saved snapshots, presenting recorded activity rather than claiming live metrics.
- Added light and dark themes and optional resume-grounded AI Q&A to support browsing and questions about professional experience.

### OMP Live — Provider-neutral voice extension
[Repository](https://github.com/chirag127/omp-live)

- Developed a provider-neutral voice extension in TypeScript with transport cancellation, timeouts, frame-size limits, and backpressure limits.
- Added simulated socket and controller tests covering malformed frames, sanitized errors, duplicate calls, resumption, and uncertain sends.

### LDC — Portfolio Analytics & Research Workspace
[Repository](https://github.com/chirag127/ldc)

- Built a native JavaScript portfolio dashboard for unofficial LenDenClub research, using Apache ECharts with accessible charts and companion tables.
- Implemented snapshot imports and reconciliation alongside cash-flow analysis for reviewing recorded portfolio activity.
- Developed a Python local bridge backed by SQLite, with source-inferred API client and MCP integrations for local research workflows.
- Added offline and mock regression tests covering client behavior, malformed responses, cancellation, pagination limits, and concurrent authentication refresh without requiring live upstream access.

### BookmarkMind — Browser extension and model-provider integrations
[Repository](https://github.com/chirag127/bookmark-mind-bs-ext)

- Developed bookmark categorization, chat over saved links, and model-comparison features, using shared provider adapters across the extension's AI integrations.
- Worked on snapshot handling alongside the bookmark and provider workflows, keeping saved application state part of the extension's functionality.
- Fixed handling of explicitly selected keyless local providers so that local-provider selection did not depend on credentials intended for other providers.
- Added offline regression coverage for provider ordering, authentication failures, cooldowns, and fallback behavior. The tests exercise integration decisions without requiring live model-provider responses.

### Publish Everywhere — Markdown publishing integrations
[Repository](https://github.com/chirag127/publish-everywhere)

- Developed Markdown-based publishing integrations with checkpoint persistence to record publishing progress across platform interactions.
- Implemented checkpoint writes through temporary files, flush, and rename rather than overwriting saved state in place.
- Made corrupt saved state and failed checkpoint saves stop publishing, avoiding continued work when publishing progress could no longer be recorded reliably.
- Added regression coverage for interrupted writes and failed replacements, focusing on the boundary between external publishing actions and local progress records.

### Agent Plugins — TypeScript generation and validation
[Repository](https://github.com/chirag127/agent-plugins)

- Worked on a TypeScript generator and validation covering eight plugin sources, with explicit checks around the generated plugin material.
- Used isolated fake-runner fixtures to exercise generator behavior without depending on external runner execution. This kept validation focused on controlled inputs and observable generated results.

### YouTube AI Navigator — Transcript-based browser extension
[Repository](https://github.com/chirag127/youtube-ai-navigator-bs-ext)

- Worked on Gemini-assisted transcript and segment features for navigating YouTube content through a browser extension.
- Integrated SponsorBlock-related segment functionality with rate limiting, addressing request behavior as part of the external-service integration.

## Archived projects

Earlier project work, now archived.

### Olivia — Python voice-assistant components
[Repository](https://github.com/chirag127/olivia)

- Worked with faster-whisper, sounddevice, and pyttsx3 for speech transcription, audio input, and speech output within a Python application.

### sponsorblock-ai — Classification modules
[Repository](https://github.com/chirag127/sponsorblock-ai)

- Developed classifier training and inference modules.

### Clear-Thought — MCP server
[Repository](https://github.com/chirag127/Clear-Thought-MCP-server)

- Worked on an MCP server exposing 12 tools, including SDK session handling and Streamable HTTP and standard-input/output transports.

## Selected upstream contributions

The following merged contributions address specific behavior in upstream projects. Each link identifies the corresponding pull request.

### Screenpipe

- Replaced per-segment speaker-backfill queries with a bounded CTE/window-function update. Added deterministic nearest-speaker selection and tests covering the selection behavior. [PR #5114](https://github.com/screenpipe/screenpipe/pull/5114)
- Implemented batched, parameterized audio-retention work within a transaction, replacing fragmented retention operations with a bounded database operation. [PR #4876](https://github.com/screenpipe/screenpipe/pull/4876)

### OpenCode

- Fixed shared asynchronous-event cancellation so cancelled subscribers do not drain buffered events or receive terminal errors. The change addresses cancellation behavior at the subscriber boundary. [PR #65441](https://github.com/anomalyco/opencode/pull/65441)

### Orca

- Fixed stalled transcript polling after bursts exceeded its recovery window. Added regression coverage for pageable history and incremental updates to exercise transcript recovery. [PR #46771](https://github.com/stablyai/orca/pull/46771)

### Paseo

- Fixed a terminal-disposer lifecycle race, addressing cleanup behavior when terminal lifecycle events overlap. [PR #10433](https://github.com/getpaseo/paseo/pull/10433)

### OpenCode Workflows

- Added opt-in retries using a fresh child for each attempt, capped backoff, usage-budget handling, and retry history. This made retry behavior explicit rather than applying it unconditionally. [PR #22](https://github.com/rphang/opencode-workflows/pull/22)

### Microsoft SkillOpt

- Added a configurable token field and omission of the temperature parameter to accommodate differing model-provider request requirements. [PR #128](https://github.com/microsoft/SkillOpt/pull/128)

### OpenWhispr

- Improved handling of archive failures so failures in the archive path were addressed explicitly. [PR #3676](https://github.com/OpenWhispr/openwhispr/pull/3676)
- Worked on cross-platform process termination, addressing cleanup behavior across operating systems. [PR #3682](https://github.com/OpenWhispr/openwhispr/pull/3682)

### OmniRoute

- Implemented request coalescing and catalog caching, addressing repeated work around shared requests and catalog retrieval. [PR #6440](https://github.com/cheaper-inference/OmniRoute/pull/6440)
- Changed error messages to English while preserving response status, separating message presentation from the existing status behavior. [PR #20756](https://github.com/cheaper-inference/OmniRoute/pull/20756)

### Career Ops

- Fixed keyword matching against HTML text, including closing-tag edge cases that affected how text was interpreted for matching. [PR #9393](https://github.com/career-ops-hq/career-ops/pull/9393)

## Education

**Bachelor of Technology, Computer Science and Engineering**
Raj Kumar Goel Institute of Technology (RKGIT), affiliated with Dr. A.P.J. Abdul Kalam Technical University (AKTU) · **2020–2024**

**Class XII — CBSE, Science**
Dehradun Public School · **2020 · 97%**

**Class X — CBSE**
Dehradun Public School · **2018 · 92%**

## Academic honors

- Branch rank 1 / college topper.
- JEE All India Rank 11,870 — 2020.
