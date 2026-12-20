// chirag127.com Worker. Static pages come from the assets layer (dist/); only /api/* runs this code.
// Hono keeps it portable (Workers now, Node or another host later). Config comes from env bindings.
//
// /api/me/* is owner-only. Cloudflare Access sits in front of it (Google login, owner email only), and every
// request is checked again here: the Cf-Access-Jwt-Assertion header must be a valid RS256 token from the team
// domain for this app's audience, and its email must be OWNER_EMAIL. 401 = no or invalid token, 403 = not the owner.
import { Hono, type MiddlewareHandler } from 'hono'
import { isOwnerEmail, verifyAccessJwt, type AccessClaims } from './access'
import { isPin, MAX_PINS, readBookmarks, readNetworth, writeBookmarks, writeNetworth, type SqlDb } from './store'

export interface Env {
  DB: SqlDb
  /** Zero Trust team domain, also the token issuer (a public var in wrangler.jsonc). */
  ACCESS_TEAM_DOMAIN?: string
  /** Audience tag of the Access application (Worker secret). */
  ACCESS_AUD?: string
  /** The only account allowed on /api/me/* (Worker secret). */
  OWNER_EMAIL?: string
}
type App = { Bindings: Env; Variables: { claims: AccessClaims } }

const MAX_BODY = 64 * 1024

export function createApp(deps: { fetch?: (url: string) => Promise<Response> } = {}) {
  const app = new Hono<App>()

  // Owner data must never sit in a shared cache.
  app.use('*', async (c, next) => {
    await next()
    c.res.headers.set('cache-control', 'no-store')
    c.res.headers.set('x-content-type-options', 'nosniff')
  })

  const ownerOnly: MiddlewareHandler<App> = async (c, next) => {
    const { ACCESS_TEAM_DOMAIN, ACCESS_AUD, OWNER_EMAIL } = c.env
    const token = c.req.header('cf-access-jwt-assertion')
    // No credential is always 401. With a credential, missing config fails closed with 500.
    if (!token) return c.json({ error: 'unauthorized', detail: 'missing token' }, 401)
    if (!ACCESS_TEAM_DOMAIN || !ACCESS_AUD || !OWNER_EMAIL?.trim()) return c.json({ error: 'server-misconfigured' }, 500)
    let claims: AccessClaims
    try {
      claims = await verifyAccessJwt(token, { teamDomain: ACCESS_TEAM_DOMAIN, aud: ACCESS_AUD, fetch: deps.fetch })
    } catch (e) {
      return c.json({ error: 'unauthorized', detail: (e as Error).message }, 401)
    }
    if (!isOwnerEmail(claims, OWNER_EMAIL)) return c.json({ error: 'forbidden' }, 403)
    c.set('claims', claims)
    await next()
  }

  /** Writes need a JSON body from this origin. Cross-site pages cannot send one without a CORS preflight. */
  async function jsonBody(c: Parameters<MiddlewareHandler<App>>[0]): Promise<{ ok: true; body: unknown } | { ok: false; res: Response }> {
    const origin = c.req.header('origin')
    if (origin && origin !== new URL(c.req.url).origin) return { ok: false, res: c.json({ error: 'cross-origin' }, 403) }
    if (!/^application\/json\b/i.test(c.req.header('content-type') ?? '')) return { ok: false, res: c.json({ error: 'json-only' }, 415) }
    const text = await c.req.text()
    if (text.length > MAX_BODY) return { ok: false, res: c.json({ error: 'too-large' }, 413) }
    try {
      return { ok: true, body: JSON.parse(text) }
    } catch {
      return { ok: false, res: c.json({ error: 'bad-json' }, 400) }
    }
  }

  app.use('/api/me/*', ownerOnly)

  app.get('/api/me/session', (c) => c.json({ owner: true, email: c.get('claims').email }))

  app.get('/api/me/networth', async (c) => {
    const row = await readNetworth(c.env.DB)
    if (!row) return c.json({ error: 'not-found' }, 404)
    return c.json({ data: row.value, updatedAt: row.updatedAt })
  })

  app.put('/api/me/networth', async (c) => {
    const r = await jsonBody(c)
    if (!r.ok) return r.res
    if (!r.body || typeof r.body !== 'object' || Array.isArray(r.body)) return c.json({ error: 'expected-object' }, 400)
    await writeNetworth(c.env.DB, r.body as Record<string, unknown>)
    return c.json({ ok: true })
  })

  app.get('/api/me/bookmarks', async (c) => {
    const row = await readBookmarks(c.env.DB)
    return c.json({ pins: row.value, updatedAt: row.updatedAt })
  })

  app.put('/api/me/bookmarks', async (c) => {
    const r = await jsonBody(c)
    if (!r.ok) return r.res
    const pins = (r.body as { pins?: unknown } | null)?.pins
    if (!Array.isArray(pins) || pins.length > MAX_PINS || !pins.every(isPin)) return c.json({ error: 'expected-pins' }, 400)
    await writeBookmarks(c.env.DB, [...new Set(pins)])
    return c.json({ ok: true })
  })

  app.notFound((c) => c.json({ error: 'not-found' }, 404))
  app.onError((e, c) => {
    console.error('api error', e instanceof Error ? e.message : String(e))
    return c.json({ error: 'server-error' }, 500)
  })
  return app
}

export default createApp()
