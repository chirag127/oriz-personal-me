// Cloudflare Access JWT checks (worker/access.ts) with a local key pair and a mocked certs endpoint.
import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { clearAccessKeyCache, verifyAccessJwt } from '../../worker/access.ts'
import { AUD, OWNER, TEAM, certsFetch, claims, keyPair, sign } from './access-fixture.ts'

const good = await keyPair('kid-1')
const other = await keyPair('kid-1') // same kid, different key: a forged signature
const opts = (f: typeof fetch) => ({ teamDomain: TEAM, aud: AUD, fetch: f })

beforeEach(() => clearAccessKeyCache())

test('a valid owner token returns its claims', async () => {
  const { f } = certsFetch([good.jwk])
  const c = await verifyAccessJwt(await sign(claims(), good), opts(f))
  assert.equal(c.email, OWNER)
})

test('the team domain may be given without https:// or with a trailing slash', async () => {
  const { f } = certsFetch([good.jwk])
  const c = await verifyAccessJwt(await sign(claims(), good), { ...opts(f), teamDomain: 'team.example.cloudflareaccess.com/' })
  assert.equal(c.email, OWNER)
})

test('a missing token is rejected', async () => {
  const { f } = certsFetch([good.jwk])
  await assert.rejects(verifyAccessJwt('', opts(f)), /missing token/)
  await assert.rejects(verifyAccessJwt(null, opts(f)), /missing token/)
})

test('a malformed token is rejected', async () => {
  const { f } = certsFetch([good.jwk])
  await assert.rejects(verifyAccessJwt('a.b', opts(f)), /malformed/)
  await assert.rejects(verifyAccessJwt('!!.??.**', opts(f)), /malformed/)
})

test('a bad signature is rejected', async () => {
  const { f } = certsFetch([good.jwk])
  await assert.rejects(verifyAccessJwt(await sign(claims(), other), opts(f)), /bad signature/)
})

test('alg none and HS256 are rejected', async () => {
  const { f } = certsFetch([good.jwk])
  await assert.rejects(verifyAccessJwt(await sign(claims(), good, { alg: 'none' }), opts(f)), /bad alg/)
  await assert.rejects(verifyAccessJwt(await sign(claims(), good, { alg: 'HS256' }), opts(f)), /bad alg/)
})

test('a wrong audience is rejected, as string or array', async () => {
  const { f } = certsFetch([good.jwk])
  await assert.rejects(verifyAccessJwt(await sign(claims({ aud: ['another-app'] }), good), opts(f)), /bad audience/)
  await assert.rejects(verifyAccessJwt(await sign(claims({ aud: 'another-app' }), good), opts(f)), /bad audience/)
})

test('a wrong issuer is rejected', async () => {
  const { f } = certsFetch([good.jwk])
  await assert.rejects(verifyAccessJwt(await sign(claims({ iss: 'https://evil.cloudflareaccess.com' }), good), opts(f)), /bad issuer/)
})

test('an expired token is rejected', async () => {
  const { f } = certsFetch([good.jwk])
  const now = Math.floor(Date.now() / 1000)
  await assert.rejects(verifyAccessJwt(await sign(claims({ exp: now - 1 }), good), opts(f)), /expired/)
})

test('a token that is not valid yet is rejected', async () => {
  const { f } = certsFetch([good.jwk])
  const now = Math.floor(Date.now() / 1000)
  await assert.rejects(verifyAccessJwt(await sign(claims({ nbf: now + 600 }), good), opts(f)), /not valid yet/)
})

test('an unknown key id is rejected', async () => {
  const { f } = certsFetch([good.jwk])
  await assert.rejects(verifyAccessJwt(await sign(claims(), { ...good, kid: 'kid-unknown' }), opts(f)), /unknown key/)
})

test('the certs are fetched once and then cached', async () => {
  const { f, calls } = certsFetch([good.jwk])
  await verifyAccessJwt(await sign(claims(), good), opts(f))
  await verifyAccessJwt(await sign(claims(), good), opts(f))
  assert.deepEqual(calls, [`${TEAM}/cdn-cgi/access/certs`])
})
