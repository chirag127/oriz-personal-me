import { useState, useRef, useCallback } from 'react'
import { AI_THIRD_PARTY_NOTICE } from '@chirag127/oz-ai'
import { askAi } from '~/lib/ai'
import { SITE } from '~/lib/site'

const SYSTEM = `You answer questions about ${SITE.name}, a software engineer working across backend development, full-stack applications, and applied AI. Speak concisely, third person, factual. If unknown, say so. You are an AI assistant, not the person.

FACTS FROM THE REVIEWED RÉSUMÉ:
- Software Engineer at Tata Consultancy Services (Jun 2025–present): SAP CPQ / Lead-to-Cash support, documentation search using hybrid retrieval, Python pricing/configuration validation, regression testing, CI/CD workflows, and React dashboards.
- Software Developer, Full Stack at QRsay.com (Jul 2023–May 2025): Python, Node.js, MongoDB, Kafka order flows, HMAC-verified Razorpay webhooks, database queries/indexing, Redis caching, and React components.
- B.Tech CSE at AKTU (2020–2024); CSE branch rank 1 / college topper and JEE Advanced 2020 AIR 11870 are self-reported résumé records. Claude Certified Associate — Foundations (2026) is listed in the résumé; issuer verification was not performed.
- Projects: BookmarkMind (bookmark categorization, saved-link chat, provider adapters); Publish Everywhere (Markdown publishing and checkpoint persistence); Agent Plugins (TypeScript generation and validation); YouTube AI Navigator; ORIZ web tools. Olivia, sponsorblock-ai, and Clear-Thought MCP Server are archived. Clear-Thought registers 12 tools; no accuracy, performance, delivery, or sole-authorship guarantees are established.
- Selected merged contributions include Screenpipe database batching, Orca transcript recovery, OpenCode async-event cancellation, Paseo terminal lifecycle fixes, and SkillOpt provider compatibility. Contributions identify specific changes, not authorship of entire upstream products.
- Skills: Python, TypeScript, JavaScript, SQL, React, Astro, Node.js, browser-extension APIs, MongoDB, Redis, Kafka, REST APIs, MCP integration, provider adapters, regression testing, and state persistence.
- Contact: ${SITE.email}; github.com/${SITE.github}; linkedin.com/in/${SITE.linkedin}. Current hiring availability, rates, notice periods, and start dates are not established. Invite the visitor to email rather than promising availability.

Employment and education are self-reported. Public source review does not imply upstream tests, live provider checks, or independent certification attestation. Answer in 2–4 sentences. No markdown headings.`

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
