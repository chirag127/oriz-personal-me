// Test-only Cloudflare Access issuer: a locally generated RSA key pair, signed tokens and a mocked certs endpoint.
// Nothing here is a real key, audience tag or email.
export const TEAM = 'https://team.example.cloudflareaccess.com'
export const AUD = 'test-aud-tag'
export const OWNER = 'owner@example.com'
const ALG = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' } as const

export interface TestKey { kid: string; privateKey: CryptoKey; jwk: JsonWebKey & { kid: string } }

export async function keyPair(kid: string): Promise<TestKey> {
  const kp = (await crypto.subtle.generateKey({ ...ALG, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['sign', 'verify'])) as CryptoKeyPair
  const pub = (await crypto.subtle.exportKey('jwk', kp.publicKey)) as JsonWebKey
  return { kid, privateKey: kp.privateKey, jwk: { kid, kty: 'RSA', alg: 'RS256', use: 'sig', n: pub.n, e: pub.e } }
}

const b64 = (b: Uint8Array | string) => Buffer.from(b).toString('base64url')

export async function sign(claims: Record<string, unknown>, key: Pick<TestKey, 'kid' | 'privateKey'>, header: Record<string, unknown> = {}) {
  const h = b64(JSON.stringify({ alg: 'RS256', kid: key.kid, typ: 'JWT', ...header }))
  const p = b64(JSON.stringify(claims))
  const sig = new Uint8Array(await crypto.subtle.sign(ALG.name, key.privateKey, new TextEncoder().encode(`${h}.${p}`)))
  return `${h}.${p}.${b64(sig)}`
}

/** Claims shaped like a Cloudflare Access app token (aud is an array). */
export function claims(over: Record<string, unknown> = {}) {
  const now = Math.floor(Date.now() / 1000)
  return { iss: TEAM, aud: [AUD], email: OWNER, sub: 'user-1', type: 'app', iat: now - 10, nbf: now - 10, exp: now + 600, ...over }
}

/** A fetch that serves only `${TEAM}/cdn-cgi/access/certs` and records every URL it was asked for. */
export function certsFetch(keys: JsonWebKey[]) {
  const calls: string[] = []
  const f = (async (input: RequestInfo | URL) => {
    const url = input instanceof Request ? input.url : String(input)
    calls.push(url)
    if (url === `${TEAM}/cdn-cgi/access/certs`) return Response.json({ keys, public_cert: {}, public_certs: [] })
    return new Response('not found', { status: 404 })
  }) as typeof fetch
  return { f, calls }
}
