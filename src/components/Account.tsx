// /account/: owner status. Cloudflare Access protects this page and /api/me/*, so only the owner reaches it on
// chirag127.com. There is no sign-in form here: Access asks for the owner's Google login before the page opens.
import { useEffect, useState } from 'react'
import { ACCESS_LOGOUT, meGet } from '~/lib/me-api'

export default function Account() {
  const [state, setState] = useState<{ status: number; email?: string } | null>(null)

  useEffect(() => {
    meGet<{ owner?: boolean; email?: string }>('session').then((r) => setState({ status: r.status, email: r.data?.email }))
  }, [])

  if (!state) return <p className="text-sm text-muted-foreground">Checking access…</p>
  if (state.status === 200) {
    return (
      <div className="grid gap-3 text-sm">
        <p>
          Signed in as the owner{state.email ? <> ({state.email})</> : null}.
        </p>
        <ul className="grid list-disc gap-1 pl-5">
          <li>
            <a className="underline underline-offset-4" href="/networth/">Net worth</a>
          </li>
          <li>
            <a className="underline underline-offset-4" href="/">Home, with your pinned pages</a>
          </li>
        </ul>
        <p>
          <a className="underline underline-offset-4" href={ACCESS_LOGOUT}>Sign out</a>
        </p>
      </div>
    )
  }
  return (
    <div className="grid gap-2 text-sm text-muted-foreground">
      <p>This page is for the site owner. Cloudflare Access asks for the owner's Google sign-in before it opens.</p>
      <p>Every public page works without an account.</p>
    </div>
  )
}
