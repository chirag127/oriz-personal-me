import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fetchPrivateEnvelope, getPrivateArtifact, privateFailure } from '../../src/lib/private-artifact.ts'
import { validBookmarkPins } from '../../src/lib/private-bookmarks.ts'
import { MAX_ENVELOPE_BYTES } from '../../src/lib/private-envelope.mjs'

test('ciphertext fetching uses only the fixed namespace and credential-free uncached requests', async (t) => {
  let requested = false
  t.mock.method(globalThis, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    requested = true
    assert.equal(input, '/private-artifacts/opaque_v1.json')
    assert.equal(init?.credentials, 'omit')
    assert.equal(init?.cache, 'no-store')
    assert.equal(init?.redirect, 'error')
    return Response.json({ ciphertext: 'synthetic' })
  })
  for (const path of ['//example.com/a.json', 'https://example.com/a.json', '/private-artifacts/../a.json', '/private-artifacts/a%2fb.json', '/private-artifacts/a.json?key=x', '/other/a.json']) {
    assert.deepEqual(await fetchPrivateEnvelope(path), { status: 0, data: null })
  }
  assert.equal(requested, false)
  assert.deepEqual(await fetchPrivateEnvelope('/private-artifacts/opaque_v1.json'), { status: 200, data: { ciphertext: 'synthetic' } })
})

test('ciphertext response rejects HTML and oversized advertised bodies before consuming them', async (t) => {
  for (const headers of [
    { 'content-type': 'text/html' },
    { 'content-type': 'application/json', 'content-length': String(MAX_ENVELOPE_BYTES + 1) },
    { 'content-type': 'application/json', 'content-length': 'invalid' },
  ]) {
    let cancelled = false
    const body = new ReadableStream<Uint8Array>({ cancel() { cancelled = true } })
    const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response(body, { headers }))
    assert.deepEqual(await fetchPrivateEnvelope('/private-artifacts/opaque.json'), { status: 0, data: null })
    assert.equal(cancelled, true)
    fetchMock.mock.restore()
  }
})

test('streaming cap is enforced without trusting content-length', async (t) => {
  let cancelled = false
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new Uint8Array(MAX_ENVELOPE_BYTES))
      controller.enqueue(new Uint8Array(1))
    },
    cancel() { cancelled = true },
  })
  t.mock.method(globalThis, 'fetch', async () => new Response(body, { headers: { 'content-type': 'application/json', 'content-length': '2' } }))
  assert.deepEqual(await fetchPrivateEnvelope('/private-artifacts/opaque.json'), { status: 0, data: null })
  assert.equal(cancelled, true)
})

test('missing ciphertext stays distinct from unavailable or corrupt responses', async (t) => {
  const mock = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 404 }))
  assert.deepEqual(await fetchPrivateEnvelope('/private-artifacts/opaque.json'), { status: 404, data: null })
  mock.mock.mockImplementation(async () => new Response(null, { status: 503 }))
  assert.deepEqual(await fetchPrivateEnvelope('/private-artifacts/opaque.json'), { status: 0, data: null })
  mock.mock.mockImplementation(async () => new Response('{', { headers: { 'content-type': 'application/json' } }))
  await assert.rejects(fetchPrivateEnvelope('/private-artifacts/opaque.json'), SyntaxError)
  assert.deepEqual(privateFailure({ code: 'permission-denied' }), { status: 403, data: null })
  assert.deepEqual(privateFailure({ code: 'unauthenticated' }), { status: 401, data: null })
  assert.deepEqual(privateFailure(new Error('private text')), { status: 0, data: null })
})

test('the fetch deadline aborts a stalled request before headers arrive', async (t) => {
  let expire!: () => void
  t.mock.method(globalThis, 'setTimeout', (callback: () => void, delay?: number) => {
    assert.equal(delay, 15_000)
    expire = callback
    return 0 as unknown as NodeJS.Timeout
  })
  let requestSignal: AbortSignal | null | undefined
  t.mock.method(globalThis, 'fetch', (_input: RequestInfo | URL, init?: RequestInit) => {
    requestSignal = init?.signal
    return Promise.withResolvers<Response>().promise
  })
  const result = fetchPrivateEnvelope('/private-artifacts/opaque.json')
  const rejected = assert.rejects(result, { name: 'TimeoutError' })
  expire()
  await rejected
  assert.equal(requestSignal?.aborted, true)
})

test('one deadline covers body streaming and does not await stalled cancellation', async (t) => {
  let expire!: () => void
  t.mock.method(globalThis, 'setTimeout', (callback: () => void, delay?: number) => {
    assert.equal(delay, 15_000)
    expire = callback
    return 0 as unknown as NodeJS.Timeout
  })
  let cancelled = false
  const { promise: reading, resolve: started } = Promise.withResolvers<void>()
  let chunks = 0
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (chunks++ === 0) controller.enqueue(new TextEncoder().encode('{"ciphertext":'))
      else started()
    },
    cancel() {
      cancelled = true
      return Promise.withResolvers<void>().promise
    },
  })
  t.mock.method(globalThis, 'fetch', async () => new Response(body, { headers: { 'content-type': 'application/json' } }))
  const result = fetchPrivateEnvelope('/private-artifacts/opaque.json')
  const rejected = assert.rejects(result, { name: 'TimeoutError' })
  await reading
  expire()
  await rejected
  assert.equal(cancelled, true)
  assert.equal(body.locked, false)
})

test('caller cancellation interrupts a stalled body and aborts the fetch signal', async (t) => {
  const controller = new AbortController()
  let requestSignal: AbortSignal | null | undefined
  let cancelled = false
  const { promise: reading, resolve: started } = Promise.withResolvers<void>()
  const body = new ReadableStream<Uint8Array>({
    pull() { started() },
    cancel() { cancelled = true },
  })
  t.mock.method(globalThis, 'fetch', async (_input: RequestInfo | URL, init?: RequestInit) => {
    requestSignal = init?.signal
    return new Response(body, { headers: { 'content-type': 'application/json' } })
  })
  const result = fetchPrivateEnvelope('/private-artifacts/opaque.json', controller.signal)
  const rejected = assert.rejects(result, { name: 'AbortError' })
  await reading
  controller.abort()
  await rejected
  assert.equal(requestSignal?.aborted, true)
  assert.equal(cancelled, true)
  assert.equal(body.locked, false)
})

test('already cancelled artifact reads perform no network request', async (t) => {
  let requested = false
  t.mock.method(globalThis, 'fetch', async () => {
    requested = true
    return Response.json({})
  })
  const controller = new AbortController()
  controller.abort()
  await assert.rejects(fetchPrivateEnvelope('/private-artifacts/opaque.json', controller.signal), { name: 'AbortError' })
  assert.deepEqual(await getPrivateArtifact('networth', controller.signal), { status: 0, data: null })
  assert.equal(requested, false)
})

test('bookmark paths enforce the full bounded safe-path schema', () => {
  assert.equal(validBookmarkPins([]), true)
  assert.equal(validBookmarkPins(['/', '/work/', '/library/reading-list']), true)
  assert.equal(validBookmarkPins(Array.from({ length: 100 }, (_, i) => `/page-${i}`)), true)
  assert.equal(validBookmarkPins(['/' + 'a'.repeat(499)]), true)
  for (const value of [null, {}, ['/ok', 1], ['//example.com'], ['/../secret'], ['/a%2fb'], ['/a\\b'], ['/a?x=1'], ['/a#x'], ['/a b'], ['/' + 'a'.repeat(500)], Array(101).fill('/ok')]) {
    assert.equal(validBookmarkPins(value), false)
  }
})
