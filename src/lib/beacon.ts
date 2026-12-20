// Cloudflare Web Analytics: the only analytics on chirag127.com (owner, 2026-12-20). It is cookieless, so it
// loads with no consent step. It is skipped on the Access-protected owner pages (/account*, /networth*).
export const CF_BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js'

/** True for the owner pages Cloudflare Access protects. */
export const isOwnerPath = (path: string) => /^\/(account|networth)(\/|$)/.test(path)

/** The beacon token to render on `path`, or null for owner pages and empty or malformed tokens. */
export function beaconToken(path: string, token: string | undefined): string | null {
  const t = token?.trim() ?? ''
  if (!/^[A-Za-z0-9_-]{8,}$/.test(t) || isOwnerPath(path)) return null
  return t
}
