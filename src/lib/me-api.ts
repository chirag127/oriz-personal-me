// Same-origin client for the owner API (/api/me/*). Cloudflare Access protects that path, so the browser sends
// the Access cookie and the Worker checks the Cf-Access-Jwt-Assertion header Access adds. No keys, no SDK.
//
// redirect: 'manual' matters: for a visitor who is not signed in, Access answers with a redirect to its login
// page on another origin. Following it would fail with a CORS error; here it becomes a plain 401.

export interface MeResult<T> {
  /** 200 with JSON, the API's own status (401, 403, 404, ...), or 0 when no API answered (network error or HTML). */
  status: number
  data: T | null
}

export async function meGet<T>(path: string): Promise<MeResult<T>> {
  try {
    const res = await fetch(`/api/me/${path}`, { credentials: 'same-origin', redirect: 'manual', headers: { accept: 'application/json' } })
    if (res.type === 'opaqueredirect') return { status: 401, data: null }
    // A host without the Worker (for example astro preview) answers with an HTML 404 page.
    if (!/application\/json/i.test(res.headers.get('content-type') ?? '')) return { status: 0, data: null }
    if (res.status !== 200) return { status: res.status, data: null }
    return { status: 200, data: (await res.json()) as T }
  } catch {
    return { status: 0, data: null }
  }
}

export async function mePut(path: string, body: unknown): Promise<boolean> {
  try {
    const res = await fetch(`/api/me/${path}`, {
      method: 'PUT',
      credentials: 'same-origin',
      redirect: 'manual',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(body),
    })
    return res.status === 200
  } catch {
    return false
  }
}

/** Cloudflare Access sign-out for this hostname. */
export const ACCESS_LOGOUT = '/cdn-cgi/access/logout'
