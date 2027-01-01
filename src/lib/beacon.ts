// Cloudflare Web Analytics: the only analytics on chirag127.com (owner, 2026-12-20). It is cookieless, so it
// loads with no consent step. Account, private-record previews and owner views never load it.
export const CF_BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js'

/** Auth and private-record surfaces, including their public descriptions. */
export const isOwnerPath = (path: string) => /^\/(account|networth|health|journal|productivity|google|videos|library|auth|sign-in|signup|settings|me)(\/|$)/.test(path)

/** The beacon token to render on `path`, or null for owner pages and empty or malformed tokens. */
export function beaconToken(path: string, token: string | undefined): string | null {
  const t = token?.trim() ?? ''
  if (!/^[A-Za-z0-9_-]{8,}$/.test(t) || isOwnerPath(path)) return null
  return t
}
