// Cloudflare Access JWT check (the Cf-Access-Jwt-Assertion header). RS256 with WebCrypto against the team's
// certs endpoint. No SDK, so it runs anywhere `fetch` and `crypto.subtle` exist (Workers, Node, Deno, Bun).
// https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/

export interface AccessClaims {
  iss: string
  aud: string | string[]
  exp: number
  nbf?: number
  iat?: number
  sub?: string
  email?: string
  type?: string
  common_name?: string
}

export interface VerifyOptions {
  /** Team domain, for example https://<team>.cloudflareaccess.com. It is also the expected `iss`. */
  teamDomain: string
  /** The Access application's audience tag. */
  aud: string
  /** Fetch used for the certs endpoint (tests pass a mock). */
  fetch?: (url: string) => Promise<Response>
  nowSec?: number
}

type Jwk = JsonWebKey & { kid?: string }
const ALG = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' } as const
/** Clock skew allowed for nbf and iat, in seconds. exp gets none. */
const SKEW = 60
const MAX_TOKEN = 16_384
const DEFAULT_TTL = 3_600_000

/** https://x.cloudflareaccess.com from "x.cloudflareaccess.com", "https://x.cloudflareaccess.com/" and so on. */
export function teamOrigin(domain: string): string {
  const d = domain.trim().replace(/\/+$/, '')
  return /^https:\/\//i.test(d) ? d.toLowerCase() : `https://${d.toLowerCase()}`
}

function b64urlBytes(s: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9_-]*$/.test(s)) throw new Error('bad base64url')
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4))
  return Uint8Array.from(b, (c) => c.charCodeAt(0))
}
const b64urlJson = <T>(s: string): T => JSON.parse(new TextDecoder().decode(b64urlBytes(s))) as T

const caches = new Map<string, { at: number; ttl: number; keys: Map<string, CryptoKey> }>()
export function clearAccessKeyCache() {
  caches.clear()
}

/** The team's signing keys, cached (at most an hour). An unknown kid refetches at most once a minute. */
async function teamKeys(origin: string, f: (url: string) => Promise<Response>, force: boolean): Promise<Map<string, CryptoKey>> {
  const now = Date.now()
  const hit = caches.get(origin)
  if (hit && now - hit.at < (force ? 60_000 : hit.ttl)) return hit.keys
  const res = await f(`${origin}/cdn-cgi/access/certs`)
  if (!res.ok) throw new Error(`certs HTTP ${res.status}`)
  const body = (await res.json()) as { keys?: Jwk[] }
  const keys = new Map<string, CryptoKey>()
  for (const k of body.keys ?? []) {
    if (k.kty !== 'RSA' || !k.kid || !k.n || !k.e) continue
    keys.set(k.kid, await crypto.subtle.importKey('jwk', { kty: 'RSA', n: k.n, e: k.e, alg: 'RS256', ext: true }, ALG, false, ['verify']))
  }
  const age = /max-age=(\d+)/i.exec(res.headers.get('cache-control') ?? '')
  caches.set(origin, { at: now, ttl: Math.min(age ? Number(age[1]) * 1000 : DEFAULT_TTL, DEFAULT_TTL), keys })
  return keys
}

/** Returns the claims of a valid Access token, or throws an Error whose message says why. */
export async function verifyAccessJwt(token: string | null | undefined, opts: VerifyOptions): Promise<AccessClaims> {
  if (!opts.teamDomain || !opts.aud) throw new Error('Access is not configured')
  if (!token) throw new Error('missing token')
  const parts = token.split('.')
  if (token.length > MAX_TOKEN || parts.length !== 3) throw new Error('malformed token')
  const [h, p, s] = parts as [string, string, string]
  let header: { alg?: unknown; kid?: unknown }
  let claims: AccessClaims
  let sig: Uint8Array<ArrayBuffer>
  try {
    header = b64urlJson(h)
    claims = b64urlJson(p)
    sig = b64urlBytes(s)
  } catch {
    throw new Error('malformed token')
  }
  if (!header || typeof header !== 'object' || !claims || typeof claims !== 'object') throw new Error('malformed token')
  if (header.alg !== 'RS256') throw new Error('bad alg')
  if (typeof header.kid !== 'string' || !header.kid) throw new Error('malformed token')

  const origin = teamOrigin(opts.teamDomain)
  const now = opts.nowSec ?? Math.floor(Date.now() / 1000)
  if (typeof claims.iss !== 'string' || teamOrigin(claims.iss) !== origin) throw new Error('bad issuer')
  const auds = Array.isArray(claims.aud) ? claims.aud : [claims.aud]
  if (!auds.includes(opts.aud)) throw new Error('bad audience')
  if (typeof claims.exp !== 'number' || claims.exp <= now) throw new Error('expired')
  if (typeof claims.nbf === 'number' && claims.nbf > now + SKEW) throw new Error('not valid yet')
  if (typeof claims.iat === 'number' && claims.iat > now + SKEW) throw new Error('not valid yet')

  const f = opts.fetch ?? ((url: string) => fetch(url))
  let key = (await teamKeys(origin, f, false)).get(header.kid)
  if (!key) key = (await teamKeys(origin, f, true)).get(header.kid)
  if (!key) throw new Error('unknown key')
  if (!(await crypto.subtle.verify(ALG.name, key, sig, new TextEncoder().encode(`${h}.${p}`)))) throw new Error('bad signature')
  return claims
}

/** True only when the token's email is the configured owner (case-insensitive). Service tokens have no email. */
export function isOwnerEmail(claims: Pick<AccessClaims, 'email'>, ownerEmail: string | undefined): boolean {
  const owner = ownerEmail?.trim().toLowerCase()
  return !!owner && typeof claims.email === 'string' && claims.email.trim().toLowerCase() === owner
}
