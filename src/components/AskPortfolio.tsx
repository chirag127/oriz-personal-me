import { useState, useRef, useCallback } from 'react'
import { AI_THIRD_PARTY_NOTICE } from '@chirag127/oz-ai'
import { askAi } from '~/lib/ai'
import { SITE } from '~/lib/site'

const SYSTEM = `You answer questions about ${SITE.name}. His professional headline is Software Engineer | Full-Stack Applications, Applied AI & SAP CPQ. He builds full-stack and AI-powered applications. Speak concisely, third person, factual. If unknown, say so. You are an AI assistant, not the person.

PROFILE FACTS:
- Software Engineer at Tata Consultancy Services (Jun 2025–present): Python pricing/configuration validation for SAP CPQ / Lead-to-Cash workflows, regression testing, CI/CD workflows, and React dashboards.
- Software Developer, Full Stack at QRsay.com (Jul 2023–May 2025): Python, Node.js, MongoDB, Kafka order flows, HMAC-verified Razorpay webhooks, database queries/indexing, Redis caching, and React components.
- B.Tech CSE at AKTU (2020–2024); CSE branch rank 1 / college topper and JEE Advanced 2020 AIR 11870. Claude Certified Associate — Foundations (2026).
- Projects: BookmarkMind (bookmark categorization, saved-link chat, provider adapters); Publish Everywhere (Markdown publishing and checkpoint persistence); Agent Plugins (TypeScript generation and validation); YouTube AI Navigator; ORIZ web tools. Olivia, sponsorblock-ai, and Clear-Thought MCP Server are archived. Clear-Thought registers 12 tools.
- Selected merged contributions include Screenpipe database batching, Orca transcript recovery, OpenCode async-event cancellation, Paseo terminal lifecycle fixes, and SkillOpt provider compatibility. Contributions identify specific changes, not authorship of entire upstream products.
- Skills: Python, TypeScript, JavaScript, SQL, React, Astro, Node.js, browser-extension APIs, MongoDB, Redis, Kafka, REST APIs, MCP integration, provider adapters, regression testing, state persistence, AWS, Azure, and PostgreSQL.
- Contact: ${SITE.email}; github.com/${SITE.github}; linkedin.com/in/${SITE.linkedin}. Current hiring availability, rates, notice periods, and start dates are not established. Invite the visitor to email rather than promising availability.

Do not invent credentials, metrics, accuracy or performance guarantees, or sole-authorship claims. Do not infer native or mobile development expertise or claim he can build anything. AWS, Azure, and PostgreSQL may be discussed as general skills; do not invent project-specific experience with them. Any machine-learning experience must be scoped to classifier-module work, not ownership of an entire ML system. Answer in 2–4 sentences. No markdown headings.`

const STARTERS = [
  'What is his tech stack?',
  'What has he contributed to open source?',
  'Which projects has he worked on?',
]

export default function AskPortfolio() {
  const [q, setQ] = useState('')
  const [a, setA] = useState('')
  const [busy, setBusy] = useState(false)
  const abort = useRef<AbortController | null>(null)

  const ask = useCallback(async (text: string) => {
    const query = text.trim()
    if (!query || busy) return
    abort.current?.abort()
    const ctrl = new AbortController()
    abort.current = ctrl
    setBusy(true)
    setA('')
    setQ(query)
    try {
      const res = await askAi(SYSTEM, [{ role: 'user', content: query }], { signal: ctrl.signal })
      if (!ctrl.signal.aborted) setA(res.text)
    } catch {
      if (!ctrl.signal.aborted) setA('The free AI providers did not answer. Try again in a minute, or read the work pages.')
    } finally {
      if (!ctrl.signal.aborted) setBusy(false)
    }
  }, [busy])

  return (
    <div className="ask-pf">
      <p id="ask-pf-notice" style={{ fontSize: 12, lineHeight: 1.5, margin: '0 0 10px', color: 'var(--ink-2)' }}>{AI_THIRD_PARTY_NOTICE}</p>
      <form
        className="ask-pf-bar"
        onSubmit={(e) => { e.preventDefault(); ask(q) }}
      >
        <span className="ask-pf-prompt" aria-hidden="true">?</span>
        <input
          className="ask-pf-input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ask about Chirag — stack, work, projects…"
          aria-label="Ask about Chirag"
          aria-describedby="ask-pf-notice"
          disabled={busy}
        />
        <button className="ask-pf-send" type="submit" disabled={busy || !q.trim()}>
          {busy ? '…' : 'probe'}
        </button>
      </form>
      <div className="ask-pf-starters">
        {STARTERS.map((s) => (
          <button key={s} type="button" className="ask-pf-chip" onClick={() => ask(s)} disabled={busy}>
            {s}
          </button>
        ))}
      </div>
      {(busy || a) && (
        <output className="ask-pf-out">
          {busy ? <span className="ask-pf-scan">reading trace…</span> : a}
        </output>
      )}
    </div>
  )
}
