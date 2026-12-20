/**
 * Public profile facts ported on 2026-12-20 from the old chirag127.com site
 * (repo chirag127/chirag127.com, src/data/profile.ts at 21a8fc5). Only facts that exist there are here.
 * Never add phone numbers, pay, family, home or office city, or job-search targets.
 */

export const SUMMARY =
  'Software engineer with 3+ years across backend, full-stack and applied AI. I build APIs, event-driven pipelines, retrieval (RAG) systems and tools for AI agents. At Tata Consultancy Services I work on SAP CPQ (Configure, Price, Quote) and Lead-to-Cash, and build AI tooling that speeds up that work. Outside the day job I build oriz.in, a family of free, privacy-first web tools, and open-source MCP servers.'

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
      'Support the SAP CPQ (Configure, Price, Quote) Lead-to-Cash platform across 20+ functional areas: bill of materials and pricing, opportunity management, quote info and terms, deal reviews and approvals, provisioning, contracting, order-based value (OBV) and public cloud order management.',
      'Built a hybrid-RAG search and documentation system over the CPQ onboarding knowledge base (100+ videos, 40+ decks): dense embeddings plus BM25 plus reranking.',
      'Automate pricing and configuration validation, testing and CI/CD workflows in Python.',
      'Build React dashboards that show backend configuration state.',
      'Diagnose configuration, pricing and quote-lifecycle issues in an Agile team.',
    ],
  },
  {
    title: 'Software Developer, Full Stack',
    org: 'QRsay.com',
    mode: 'Remote',
    start: 'Jul 2023',
    end: 'May 2025',
    points: [
      'Built and maintained a food-commerce platform end to end with Python, Node.js and MongoDB.',
      'Designed an event-driven order pipeline on Apache Kafka that keeps orders in sync across outlets under peak load.',
      'Integrated the Razorpay payment gateway with HMAC-verified webhooks.',
      'Cut API response times with query optimisation, indexing and Redis caching. Built React components.',
    ],
  },
]

/** SAP CPQ strengths, as listed on the old site. */
export const CPQ_COMPETENCIES = [
  { area: 'Product configuration', text: 'Bill of materials, configurable products, attributes, compatibility rules and product hierarchies.' },
  { area: 'Pricing and quoting', text: 'Pricing rules, discount structures, quote design, proposal documents and deal review workflows.' },
  { area: 'Lead-to-Cash flow', text: 'Opportunity management, quote info and terms, contracting, provisioning, OBV and cloud order management.' },
  { area: 'Automation', text: 'Python checks for pricing and configuration, regression tests and CI/CD for quote-lifecycle changes.' },
  { area: 'Knowledge systems', text: 'Hybrid-RAG search over onboarding material so new team members find answers faster.' },
] as const

export const RESUME_PROJECTS = [
  { name: 'rag-lens', url: 'https://github.com/chirag127/rag-lens', tech: ['Python', 'FastAPI', 'LanceDB', 'RAG', 'Evals'], text: 'Hybrid-RAG service: dense embeddings plus BM25, reciprocal rank fusion and cross-encoder reranking over LanceDB, served with FastAPI and Docker. A retrieval eval suite reports Recall@k, MRR and nDCG.' },
  { name: 'Clear-Thought MCP Server', url: 'https://github.com/chirag127/Clear-Thought-MCP-server', tech: ['TypeScript', 'MCP SDK'], text: 'Model Context Protocol server that gives AI agents structured-thinking tools: sequential thinking, mental models, debugging approaches, decision frameworks and more.' },
  { name: 'go-vault', url: 'https://github.com/chirag127/go-vault', tech: ['Go', 'gRPC', 'PostgreSQL', 'Redis', 'Prometheus'], text: 'Go gRPC microservice with Protocol Buffers, PostgreSQL through pgx, a Redis read-through cache and rate limiting, Prometheus metrics and graceful shutdown.' },
  { name: 'agent-plugins', url: 'https://github.com/chirag127/agent-plugins', tech: ['TypeScript', 'Claude Code', 'MCP'], text: 'Marketplace of open-source plugins for AI coding agents: skills, sub-agents, MCP servers and hooks, generated from one source for several agent tools.' },
  { name: 'OmniDistribute', url: 'https://github.com/chirag127/OmniDistribute', tech: ['TypeScript', 'Adapters', 'Resilience'], text: 'Idempotent content-distribution engine that publishes one Markdown source to many platforms. Adapter pattern with circuit breaker and retry for at-least-once delivery.' },
  { name: 'deploy-kit', url: 'https://github.com/chirag127/deploy-kit', tech: ['Kubernetes', 'Terraform', 'Argo CD'], text: 'Reference GitOps deployment: Kustomize and Helm manifests (HPA, probes, NetworkPolicy), Terraform, Argo CD, Prometheus and Grafana.' },
] as const

export const SKILL_GROUPS = [
  { title: 'Languages', items: ['Python (advanced)', 'TypeScript', 'JavaScript', 'Go', 'SQL', 'Bash'] },
  { title: 'Backend', items: ['Node.js', 'FastAPI', 'Flask', 'Express', 'REST APIs', 'gRPC and Protocol Buffers', 'Microservices', 'Apache Kafka', 'OAuth2'] },
  { title: 'Applied AI and LLMs', items: ['RAG pipelines (dense, BM25, RRF, reranking)', 'Vector search (LanceDB)', 'Retrieval and LLM evals (Recall@k, MRR, nDCG, LLM-as-judge)', 'MCP server development', 'Multi-agent orchestration and tool calling', 'Multi-provider LLMs (Gemini, Groq, Mistral, NVIDIA NIM, Cohere)', 'Prompt engineering', 'Scraping (Playwright, httpx, BeautifulSoup)'] },
  { title: 'SAP CPQ and Lead-to-Cash', items: ['SAP CPQ configuration and pricing', 'Quote lifecycle', 'Deal reviews and approvals', 'Contracting and provisioning', 'Cloud order management', 'Python automation for CPQ checks'] },
  { title: 'Data', items: ['PostgreSQL (Neon, Supabase, pgx)', 'MongoDB', 'Redis and Upstash', 'Turso (SQLite at the edge)'] },
  { title: 'Cloud and DevOps', items: ['Docker', 'Kubernetes (Kustomize, Helm)', 'Terraform', 'Argo CD', 'Prometheus and Grafana', 'OpenTelemetry', 'Cloudflare Workers', 'GitHub Actions'] },
] as const

export const EDUCATION = [
  { title: 'B.Tech, Computer Science and Engineering', org: 'Dr. A.P.J. Abdul Kalam Technical University (AKTU)', years: '2020 to 2024', note: 'Rank 1 in the CSE branch (college topper).' },
  { title: 'CBSE Class XII, Science', org: 'CBSE', years: '2020', note: 'Scored 97%.' },
] as const

export const HONOURS = [
  'JEE Advanced 2020: All India Rank 11870.',
  'Claude Certified Associate, Foundations (Anthropic, 2026).',
  'Rank 1 in the B.Tech CSE branch (college topper).',
] as const
