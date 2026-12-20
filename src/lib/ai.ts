// Chat helpers shared by the digital twin (TwinChat.tsx) and the home "Ask" box (AskPortfolio.tsx).
// Both use the kit's @chirag127/oz-ai client: free keyless providers with failover, a stale-reply guard
// and per-provider cooldowns. The old hand-rolled chain (llm7, OVH, api.g4f.dev) stopped answering.
// The client is imported on first use, so pages that never ask a question do not download it.
import type { AiClient, AiClientOptions } from '@chirag127/oz-ai'

export type Message = { role: 'user' | 'assistant'; content: string }
export type CtxRecord = { t: string; u: string; x: string }

let shared: Promise<AiClient> | undefined

/** One client per page, so cooldowns learned by one widget help the other. Tests pass their own `fetch`. */
async function clientFor(opts: AiClientOptions): Promise<AiClient> {
  const load = async (o: AiClientOptions) => (await import('@chirag127/oz-ai')).createAiClient(o)
  if (opts.fetch) return load({ storage: null, ...opts })
  shared ??= load(opts)
  return shared
}

export async function askAi(
  system: string,
  messages: Message[],
  opts: AiClientOptions & { signal?: AbortSignal } = {},
): Promise<{ text: string; provider?: string }> {
  const { signal, ...clientOpts } = opts
  const stream = (await clientFor(clientOpts)).chat({
    messages: [{ role: 'system', content: system }, ...messages],
    signal,
  })
  const text = (await stream.text).trim()
  if (!text) throw new Error('The free AI providers returned an empty answer. Try again in a moment.')
  return { text, provider: stream.provider }
}

/**
 * Keyword retrieval over /ai/context.json. Deliberately simple: a site that ships every fact as a short
 * record does not need embeddings, and term overlap cannot silently drift the way a stale index can.
 */
export function retrieve(query: string, corpus: CtxRecord[], limit = 6): string {
  if (!corpus.length) return ''
  const terms = query.toLowerCase().match(/[a-z0-9]{3,}/g) ?? []
  if (!terms.length) return corpus.slice(0, 3).map((r) => `[${r.t}] ${r.x}`).join('\n')
  return corpus
    .map((r) => {
      const hay = `${r.t} ${r.x}`.toLowerCase()
      let score = 0
      for (const term of new Set(terms)) if (hay.includes(term)) score += 1
      if (hay.includes(query.toLowerCase())) score += 3
      return { r, score }
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => `[${s.r.t}] ${s.r.x}`)
    .join('\n')
}
