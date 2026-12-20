// The AI features must answer when the old keyless endpoints are down. The fake network below is what a
// browser saw on 2026-12-20: llm7 and OVH answer 429, api.g4f.dev fails TLS, g4f.space and Pollinations answer.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { askAi } from '../../src/lib/ai.ts'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

function network(answering: (url: string) => boolean) {
  const calls: { url: string; body: any }[] = []
  const f = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)
    const body = init?.body ? JSON.parse(String(init.body)) : undefined
    calls.push({ url, body })
    if (url.includes('api.g4f.dev')) throw new TypeError('net::ERR_SSL_PROTOCOL_ERROR')
    if (url.includes('api.llm7.io') || url.includes('kepler.ai.cloud.ovh.net')) return json({ message: 'rate limit' }, 429)
    if (answering(url)) {
      return json({
        id: `r-${calls.length}`,
        created: Math.floor(Date.now() / 1000),
        choices: [{ message: { role: 'assistant', content: ' TypeScript and Python. ' } }],
      })
    }
    return json({ error: 'down' }, 503)
  }) as typeof fetch
  return { f, calls }
}

test('answers through a working free provider when the old endpoints fail', async () => {
  const { f, calls } = network((u) => u.includes('pollinations.ai'))
  const res = await askAi('You are a test.', [{ role: 'user', content: 'Stack?' }], { fetch: f })
  assert.equal(res.text, 'TypeScript and Python.')
  assert.ok(calls.some((c) => c.url.includes('pollinations.ai')), 'pollinations was never tried')
})

test('sends the system prompt first and the question last', async () => {
  const { f, calls } = network((u) => u.includes('g4f.space'))
  await askAi('SYSTEM-MARKER', [{ role: 'user', content: 'QUESTION-MARKER' }], { fetch: f })
  const sent = calls.find((c) => c.url.includes('g4f.space'))?.body
  assert.ok(sent, 'g4f.space was never tried')
  assert.ok(JSON.stringify(sent.messages[0]).includes('SYSTEM-MARKER'))
  assert.equal(sent.messages.at(-1).content, 'QUESTION-MARKER')
})

test('rejects with a readable error when every provider fails', async () => {
  const { f } = network(() => false)
  await assert.rejects(askAi('s', [{ role: 'user', content: 'q' }], { fetch: f }), /./)
})
