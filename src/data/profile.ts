/**
 * Public profile reviewed against resume/cv.md and article-digest.md on 2026-12-28.
 * Employment, education and learning are self-reported. Project descriptions
 * reflect reviewed source, not live testing or issuer attestation.
 * Never add private contacts, pay, family, cities or job-search targets.
 */

export const SUMMARY =
  'Software Engineer building full-stack web applications, backend services, APIs, and applied AI tools with Python, Node.js, React, and TypeScript. Experience spans SAP CPQ and Lead-to-Cash workflows, automation, data integration, regression testing, and open-source engineering. Applied AI work includes LLM integrations, generative AI applications, retrieval-augmented generation (RAG), and model-provider adapters.'

export interface Role {
  title: string
  org: string
  mode: string
  start: string
  end: string
  points: string[]
}

export const ROLES: Role[] = [
  {
    title: 'Software Engineer',
    org: 'Tata Consultancy Services',
    mode: 'India',
    start: 'Jun 2025',
    end: 'Present',
    points: [
      'Work on SAP CPQ (Configure, Price, Quote) and Lead-to-Cash workflows, diagnosing configuration, pricing and quote-lifecycle issues in an Agile team.',
      'Work with product configuration, bill of materials, pricing, opportunity management, quote information, deal reviews, contracting, provisioning and cloud order management.',
      'Build documentation-search tooling using hybrid retrieval for onboarding material.',
      'Automate pricing and configuration validation with Python and contribute to regression testing and CI/CD workflows.',
      'Build React dashboards that expose backend configuration state.',
    ],
  },
  {
    title: 'Software Developer, Full Stack',
    org: 'QRsay.com',
    mode: 'Remote',
    start: 'Jul 2023',
    end: 'May 2025',
    points: [
      'Built and maintained a food-commerce platform with Python, Node.js and MongoDB.',
      'Designed an event-driven order pipeline using Apache Kafka to synchronize orders across outlets.',
      'Integrated Razorpay payments with HMAC-verified webhooks.',
      'Worked on database queries, indexing, Redis caching and modular React components.',
    ],
  },
]

export const CPQ_COMPETENCIES = [
  { area: 'Product configuration', text: 'Configurable attributes, compatibility rules, product hierarchies and bill of materials.' },
  { area: 'Pricing and quoting', text: 'Pricing rules, quote design, proposal documents and deal-review workflows.' },
  { area: 'Lead-to-Cash workflows', text: 'Diagnosis of quoting, contracting, provisioning and cloud order-management issues.' },
  { area: 'Automation', text: 'Configuration validation, regression checks, Python automation and API integration.' },
  { area: 'Knowledge systems', text: 'Documentation-search tooling using hybrid retrieval for onboarding material.' },
] as const

export const RESUME_PROJECTS = [
  { name: 'ORIZ', url: 'https://github.com/chirag127/oriz-site', website: 'https://oriz.in/', tech: ['Astro', 'React', 'TypeScript', 'Cloudflare Workers'], archived: false, text: 'Personal web-tool portfolio with reusable interface packages, browser-side tools and data-oriented applications.' },
  { name: 'chirag127.com', url: 'https://github.com/chirag127/oriz-personal-me', website: 'https://chirag127.com/', tech: ['Astro', 'React', 'TypeScript', 'Cloudflare Workers'], archived: false, text: 'Personal platform and knowledge hub with career and resume content, searchable project and contribution directories, a media library, personal timeline and interests, snapshot-based activity and coding dashboards, and optional resume-grounded AI Q&A.' },
  { name: 'OMP Live', url: 'https://github.com/chirag127/omp-live', tech: ['TypeScript', 'Real-time AI'], archived: false, text: 'Provider-neutral real-time AI voice extension with cancellation, timeouts, frame-size and backpressure limits. Simulated transport and controller tests cover malformed frames, sanitized errors, duplicate calls and session resumption.' },
  { name: 'LDC', url: 'https://github.com/chirag127/ldc', tech: ['JavaScript', 'Python', 'SQLite', 'Apache ECharts', 'MCP'], archived: false, text: 'Unofficial LenDenClub portfolio analytics and research workspace with snapshot imports, reconciliation, cash-flow analysis, and accessible Apache ECharts charts and tables. Includes a Python/SQLite bridge, an MCP adapter, and offline tests.' },
  { name: 'BookmarkMind', url: 'https://github.com/chirag127/bookmark-mind-bs-ext', tech: ['JavaScript', 'Manifest V3', 'Browser APIs', 'Provider adapters'], archived: false, text: 'Browser extension for bookmark categorization, saved-link chat and model comparison. Includes a shared provider adapter, model discovery, snapshot restoration and settings-export secrecy tests.' },
  { name: 'Publish Everywhere', url: 'https://github.com/chirag127/publish-everywhere', tech: ['TypeScript', 'Publishing integrations', 'State persistence'], archived: false, text: 'Formerly OmniDistribute. Markdown publishing tool with platform integrations and retry handling. Checkpoint writes use an exclusive temporary file, flush and rename; corrupt state or failed saves stop publishing.' },
  { name: 'Agent Plugins', url: 'https://github.com/chirag127/agent-plugins', tech: ['TypeScript', 'Code generation', 'Plugin validation'], archived: false, text: 'TypeScript generator for agent-plugin formats, with validation and regeneration checks. Organizes eight plugin source repositories; generator and CI tests use isolated fixtures and fake runners.' },
  { name: 'YouTube AI Navigator', url: 'https://github.com/chirag127/youtube-ai-navigator-bs-ext', tech: ['JavaScript', 'Manifest V3', 'Gemini integration'], archived: false, text: 'Browser-extension project for summaries, transcript and segment navigation, and SponsorBlock integration. Includes Gemini clients, HTTP request handling and rate-limit infrastructure.' },
  { name: 'ORIZ Portfolio Lab', url: 'https://github.com/chirag127/oriz-portfolio-lab', tech: ['TypeScript', 'Astro', 'React'], archived: false, text: 'Portfolio-allocation interface and financial calculations built with TypeScript, Astro and React.' },
  { name: 'ORIZ IPO', url: 'https://github.com/chirag127/oriz-money-ipo', tech: ['Python', 'Data collection'], archived: false, text: 'IPO Grey Market Premium collection and ranking tooling.' },
  { name: 'ORIZ MMI', url: 'https://github.com/chirag127/oriz-money-mmi', tech: ['Data collection', 'Dashboards'], archived: false, text: 'Tickertape Market Mood Index collection and dashboard project.' },
  { name: 'ORIZ Nifty Signal', url: 'https://github.com/chirag127/oriz-money-nifty-signal', tech: ['Python', 'Market research'], archived: false, text: 'Valuation and sentiment research using index valuation inputs.' },
  { name: 'FII/DII Activity API', url: 'https://github.com/chirag127/fii-dii-activity-api', tech: ['Python', 'Data tooling'], archived: false, text: 'Tooling for Indian institutional-flow data.' },
  { name: 'Olivia', url: 'https://github.com/chirag127/olivia', tech: ['Python', 'Speech recognition', 'Voice commands'], archived: true, text: 'Archived voice-assistant project using faster-whisper, sounddevice and pyttsx3/SAPI5. Speech handling is separate from the command loop; local transcription requires available model files.' },
  { name: 'sponsorblock-ai', url: 'https://github.com/chirag127/sponsorblock-ai', tech: ['Python', 'Classification', 'Training and inference'], archived: true, text: 'Archived sponsor-segment classification project with training, inference and submission modules, inference tests and a ModernBERT notebook.' },
  { name: 'Clear-Thought MCP Server', url: 'https://github.com/chirag127/Clear-Thought-MCP-server', tech: ['TypeScript', 'MCP SDK', 'Streamable HTTP'], archived: true, text: 'Archived MCP server with 12 registered structured-thinking tools and session-based Streamable HTTP alongside stdio. Includes integration-test compatibility updates for the SDK migration.' },
] as const

export const SKILL_GROUPS = [
  { title: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'SQL', 'HTML', 'CSS'] },
  { title: 'Web development', items: ['React', 'Astro', 'Node.js', 'REST APIs', 'Browser-extension APIs'] },
  { title: 'Data and integrations', items: ['PostgreSQL', 'MongoDB', 'Redis caching', 'SQL queries', 'Apache Kafka order flows', 'Razorpay webhooks'] },
  { title: 'Cloud and delivery', items: ['AWS', 'Microsoft Azure', 'Cloudflare Workers', 'Docker', 'Git', 'GitHub Actions', 'CI/CD'] },
  { title: 'Applied AI and developer tools', items: ['LLM integrations', 'Generative AI applications', 'Retrieval-augmented generation (RAG)', 'Hybrid documentation retrieval', 'MCP integration', 'Provider adapters', 'Structured requests'] },
  { title: 'Machine learning project experience', items: ['Classification training and inference modules — archived sponsorblock-ai project'] },
  { title: 'Testing and reliability', items: ['Unit and integration tests', 'Mocked providers', 'Asynchronous cancellation', 'Regression testing', 'State persistence'] },
  { title: 'SAP CPQ and Lead-to-Cash', items: ['Configuration', 'Pricing validation', 'Quote lifecycle', 'Lead-to-Cash workflows'] },
] as const

export const EDUCATION = [
  { title: 'B.Tech, Computer Science and Engineering', org: 'Raj Kumar Goel Institute of Technology (RKGIT), affiliated to Dr. A.P.J. Abdul Kalam Technical University (AKTU)', years: '2020 to 2024', note: 'CSE branch Rank 1 / college topper.' },
  { title: 'CBSE Class XII, Science', org: 'Dehradun Public School', years: '2020', note: 'Score: 97%.' },
  { title: 'CBSE Class X', org: 'Dehradun Public School', years: '2018', note: 'Score: 92%.' },
] as const

export const HONOURS = [
  'JEE Advanced 2020: All India Rank 11870.',
  'Claude Certified Associate — Foundations, Anthropic (2026).',
  'B.Tech CSE branch Rank 1 / college topper.',
] as const

export const CREDENTIALS = [
  { title: 'Claude Certified Associate — Foundations', issuer: 'Anthropic', year: '2026', note: 'Foundational knowledge of Claude.' },
] as const

export const LEARNING = {
  provider: 'Udemy Business via TCS',
  topics: ['Python', 'MCP', 'Generative AI', 'Machine learning', 'Responsible AI', 'Agile', 'Communication'],
  note: 'Learning across software development, applied AI and professional skills.',
} as const

export const CONTRIBUTIONS = [
  { project: 'Screenpipe', label: 'PR #5114', url: 'https://github.com/screenpipe/screenpipe/pull/5114', text: 'Replaced per-segment speaker-backfill queries with a bounded CTE/window-function update and deterministic nearest-speaker selection; added reference-result, query-plan and concurrent-writer regressions.' },
  { project: 'Screenpipe', label: 'PR #4876', url: 'https://github.com/screenpipe/screenpipe/pull/4876', text: 'Batched audio-retention deletion into parameter-bound groups within the existing transaction instead of issuing a statement per ID.' },
  { project: 'Orca', label: 'PR #46771', url: 'https://github.com/stablyai/orca/pull/46771', text: 'Fixed stalled OpenCode transcript polling after bursts beyond the recovery window, preserving pageable history and incremental appends; added SQLite/fake-timer regression coverage.' },
  { project: 'OpenCode', label: 'PR #65441', url: 'https://github.com/anomalyco/opencode/pull/65441', text: 'Fixed shared async-event cancellation after source completion so cancelled subscribers do not drain buffered events or receive terminal errors, while preserving uncancelled subscribers.' },
  { project: 'Paseo', label: 'PR #10433', url: 'https://github.com/getpaseo/paseo/pull/10433', text: 'Fixed a terminal lifecycle race where an old disposer could remove a cleared and rebound terminal registration.' },
  { project: 'OpenCode Workflows', label: 'PR #22', url: 'https://github.com/rphang/opencode-workflows/pull/22', text: 'Implemented opt-in retries with fresh child sessions, capped exponential backoff, cumulative usage accounting and persisted failed-attempt history, respecting stop and budget conditions.' },
  { project: 'Microsoft SkillOpt', label: 'PR #128', url: 'https://github.com/microsoft/SkillOpt/pull/128', text: 'Extended the OpenAI-compatible Qwen backend with configurable completion-token fields and explicit temperature omission, including optimizer/target-specific configuration and regressions.' },
  { project: 'OpenWhispr', label: 'PR #3676', url: 'https://github.com/OpenWhispr/openwhispr/pull/3676', text: 'Made Windows archive-extraction failures terminate and reject correctly, with corrupt-archive coverage.' },
  { project: 'OpenWhispr', label: 'PR #3682', url: 'https://github.com/OpenWhispr/openwhispr/pull/3682', text: 'Fixed cross-platform process termination by propagating platform selection and handling Windows children without a PID.' },
  { project: 'ScreenMind', label: 'PR #33', url: 'https://github.com/ayushh0110/ScreenMind/pull/33', text: 'Hardened agent path/filename handling and prevented unauthenticated replacement of an existing dashboard PIN during setup; added regressions.' },
  { project: 'DSH Free Search', label: 'PR #183', url: 'https://github.com/DDDMUC/dsh-free-search/pull/183', text: 'Added configurable OpenAI-compatible search endpoints and model selection, citation extraction, URL normalization and sanitized failure messages.' },
  { project: 'OmniRoute', label: 'PR #6440', url: 'https://github.com/cheaper-inference/OmniRoute/pull/6440', text: 'Added in-flight coalescing and short-lived response caching for model-catalog requests, with tests for shared and distinct request keys.' },
  { project: 'OmniRoute', label: 'PR #20756', url: 'https://github.com/cheaper-inference/OmniRoute/pull/20756', text: 'Corrected English-language service/API error messages while preserving status codes and control flow.' },
  { project: 'Career Ops', label: 'PR #9393', url: 'https://github.com/career-ops-hq/career-ops/pull/9393', text: 'Fixed HTML-to-text keyword matching for script/style closing tags with whitespace or attributes and added three regressions; AI assistance was disclosed.' },
  { project: 'AdGuard Filters', label: 'PR #93898', url: 'https://github.com/AdguardTeam/AdguardFilters/pull/93898', text: 'Contributed a site-specific extended-CSS annoyance filter.' },
] as const
