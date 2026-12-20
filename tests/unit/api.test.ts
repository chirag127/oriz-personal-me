// /api/me/* on the Hono app (worker/index.ts): every request needs a valid Cloudflare Access token for the owner.
// D1 is a real in-memory SQLite with the migrations applied; the certs endpoint is mocked.
import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { clearAccessKeyCache } from '../../worker/access.ts'
import { createApp, type Env } from '../../worker/index.ts'
import { AUD, OWNER, TEAM, certsFetch, claims, keyPair, sign } from './access-fixture.ts'
import { sqliteD1 } from './sqlite-d1.ts'

const good = await keyPair('kid-1')
const other = await keyPair('kid-1')
const BASE = 'https://me.example.test'

function setup() {
  const { f } = certsFetch([good.jwk])
  const app = createApp({ fetch: f })
  const env: Env = { DB: sqliteD1(), ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD, OWNER_EMAIL: OWNER }
  const call = (path: string, init: RequestInit = {}, e: Env = env) => app.request(`${BASE}${path}`, init, e)
  return { call, env }
}
const auth = async (over: Record<string, unknown> = {}, key = good) => ({ 'cf-access-jwt-assertion': await sign(claims(over), key) })
const put = (headers: Record<string, string>, body: unknown): RequestInit => ({
  method: 'PUT',
  headers: { ...headers, 'content-type': 'application/json', origin: BASE },
  body: JSON.stringify(body),
})

beforeEach(() => clearAccessKeyCache())

for (const path of ['/api/me/networth', '/api/me/bookmarks', '/api/me/session']) {
  test(`${path}: no Access header gets 401`, async () => {
    const res = await setup().call(path)
    assert.equal(res.status, 401)
    assert.equal(res.headers.get('cache-control'), 'no-store')
  })
}

test('a bad signature gets 401', async () => {
  assert.equal((await setup().call('/api/me/networth', { headers: await auth({}, other) })).status, 401)
})

test('a wrong audience gets 401', async () => {
  assert.equal((await setup().call('/api/me/networth', { headers: await auth({ aud: ['another-app'] }) })).status, 401)
})

test('an expired token gets 401', async () => {
  const exp = Math.floor(Date.now() / 1000) - 5
  assert.equal((await setup().call('/api/me/bookmarks', { headers: await auth({ exp }) })).status, 401)
})

test('a valid token for someone else gets 403', async () => {
  assert.equal((await setup().call('/api/me/networth', { headers: await auth({ email: 'someone@example.com' }) })).status, 403)
})

test('a service token (no email) gets 403', async () => {
  assert.equal((await setup().call('/api/me/networth', { headers: await auth({ email: undefined, common_name: 'svc.access' }) })).status, 403)
})

test('missing ACCESS_AUD or OWNER_EMAIL fails closed', async () => {
  const s = setup()
  const headers = await auth()
  assert.equal((await s.call('/api/me/networth', { headers }, { ...s.env, ACCESS_AUD: '' })).status, 500)
  assert.equal((await s.call('/api/me/networth', { headers }, { ...s.env, OWNER_EMAIL: '' })).status, 500)
})

test('the owner gets 200 on the session route, with any email case', async () => {
  const res = await setup().call('/api/me/session', { headers: await auth({ email: OWNER.toUpperCase() }) })
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { owner: true, email: OWNER.toUpperCase() })
})

test('net worth: 404 before the first upload, then PUT and GET round-trip with 200', async () => {
  const { call } = setup()
  const headers = await auth()
  assert.equal((await call('/api/me/networth', { headers })).status, 404)
  const doc = { generated: 'dummy', total: 1, nested: { a: [1, 2] } }
  assert.equal((await call('/api/me/networth', put(headers, doc))).status, 200)
  const res = await call('/api/me/networth', { headers })
  assert.equal(res.status, 200)
  assert.deepEqual(((await res.json()) as { data: unknown }).data, doc)
})

test('net worth PUT rejects a non-object body with 400', async () => {
  const { call } = setup()
  const headers = await auth()
  assert.equal((await call('/api/me/networth', put(headers, [1, 2]))).status, 400)
  assert.equal((await call('/api/me/networth', { ...put(headers, {}), body: '{not json' })).status, 400)
})

test('bookmarks: empty list first, then PUT and GET round-trip with 200', async () => {
  const { call } = setup()
  const headers = await auth()
  const first = await call('/api/me/bookmarks', { headers })
  assert.equal(first.status, 200)
  assert.deepEqual(((await first.json()) as { pins: unknown }).pins, [])
  assert.equal((await call('/api/me/bookmarks', put(headers, { pins: ['/now/', '/library/music/'] }))).status, 200)
  const res = await call('/api/me/bookmarks', { headers })
  assert.deepEqual(((await res.json()) as { pins: unknown }).pins, ['/now/', '/library/music/'])
})

test('bookmarks PUT accepts only root-relative paths', async () => {
  const { call } = setup()
  const headers = await auth()
  assert.equal((await call('/api/me/bookmarks', put(headers, { pins: ['https://evil.example/'] }))).status, 400)
  assert.equal((await call('/api/me/bookmarks', put(headers, { pins: ['//evil.example/'] }))).status, 400)
  assert.equal((await call('/api/me/bookmarks', put(headers, { pins: 'nope' }))).status, 400)
})

test('a cross-origin write gets 403 and a non-JSON write gets 415', async () => {
  const { call } = setup()
  const headers = await auth()
  const cross = put(headers, { pins: [] })
  ;(cross.headers as Record<string, string>).origin = 'https://evil.example'
  assert.equal((await call('/api/me/bookmarks', cross)).status, 403)
  const text = put(headers, { pins: [] })
  ;(text.headers as Record<string, string>)['content-type'] = 'text/plain'
  assert.equal((await call('/api/me/bookmarks', text)).status, 415)
})

test('unknown /api routes get a JSON 404', async () => {
  const res = await setup().call('/api/nope')
  assert.equal(res.status, 404)
  assert.match(res.headers.get('content-type') ?? '', /json/)
})
