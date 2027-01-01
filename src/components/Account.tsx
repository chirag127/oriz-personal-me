import { useEffect, useRef, useState } from 'react'
import { authConfigured, subscribeAuth, signIn, signOut } from '~/lib/auth-client'
import { getPrivateMembership } from '~/lib/private-artifact'

type AccountState =
  | { kind: 'loading' | 'signed-out' | 'checking' | 'nonmember' | 'member' }
  | { kind: 'error'; message: string }

const PRIVATE_PAGES = [
  { href: '/networth/', label: 'Net worth' },
  { href: '/health/', label: 'Health' },
  { href: '/journal/', label: 'Journal' },
  { href: '/productivity/', label: 'Productivity' },
  { href: '/library/', label: 'Library' },
  { href: '/library/videos/', label: 'Videos' },
  { href: '/google/', label: 'Google records' },
]

export default function Account() {
  const [state, setState] = useState<AccountState>({ kind: 'loading' })
  const [pending, setPending] = useState<'sign-in' | 'sign-out' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [identity, setIdentity] = useState<string | null>(null)
  const generation = useRef(0)
  const action = useRef<'sign-in' | 'sign-out' | null>(null)

  useEffect(() => {
    if (!authConfigured) return
    const unsubscribe = subscribeAuth((user) => {
      // Ignore token refreshes while signing out; never restore private UI.
      if (action.current === 'sign-out') return
      const current = ++generation.current
      action.current = null
      setPending(null)
      setError(null)
      setIdentity(user ? user.email || user.displayName || user.uid : null)
      setState({ kind: user ? 'checking' : 'signed-out' })
      if (!user) return
      void getPrivateMembership().then((result) => {
        if (current !== generation.current) return
        if (result.status === 200 && result.data?.enabled === true) {
          setState({ kind: 'member' })
        } else if (result.status === 403 || result.status === 404) {
          setState({ kind: 'nonmember' })
        } else {
          setState({
            kind: 'error',
            message: result.status === 401
              ? 'Your session could not be verified. Sign out and sign in again.'
              : 'Bookmark membership could not be checked. Try checking again. Dataset access is checked separately.',
          })
        }
      }).catch(() => {
        if (current === generation.current) {
          setState({ kind: 'error', message: 'Bookmark membership could not be checked. Try checking again.' })
        }
      })
    })
    return () => {
      ++generation.current
      unsubscribe()
    }
  }, [])

  async function logIn() {
    if (action.current) return
    const current = generation.current
    action.current = 'sign-in'
    setPending('sign-in')
    setError(null)
    try {
      await signIn()
      if (current === generation.current) {
        action.current = null
        setPending(null)
      }
    } catch {
      if (current !== generation.current) return
      action.current = null
      setPending(null)
      setError('Google sign-in did not complete. Allow popups for this site, then try again in a supported browser. No redirect was started.')
    }
  }

  async function logOut() {
    if (action.current) return
    const current = ++generation.current
    action.current = 'sign-out'
    setState({ kind: 'signed-out' })
    setIdentity(null)
    setError(null)
    setPending('sign-out')
    try {
      await signOut()
    } catch {
      if (current === generation.current) {
        setState({ kind: 'error', message: 'Sign-out did not complete. Please try signing out again.' })
      }
    } finally {
      if (current === generation.current) {
        action.current = null
        setPending(null)
      }
    }
  }

  if (!authConfigured) {
    return (
      <div className="grid gap-3 text-sm text-muted-foreground">
        <p>Google sign-in is not configured on this site. Private access is unavailable.</p>
        <p>Public pages remain available without an account.</p>
      </div>
    )
  }

  const signedIn = state.kind === 'checking' || state.kind === 'member' || state.kind === 'nonmember' || state.kind === 'error'
  const buttonClass = 'min-h-11 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-60'

  return (
    <div className="grid gap-4 text-sm">
      <div aria-live="polite" className="grid gap-3">
        {state.kind === 'loading' && <p className="text-muted-foreground">Loading Google sign-in…</p>}
        {identity && <p>Signed in as {identity}.</p>}
        {state.kind === 'checking' && <p className="text-muted-foreground">Checking bookmark membership…</p>}
        {state.kind === 'signed-out' && (
          <p className="text-muted-foreground">Sign in with Google on this site. Public pages do not require an account. Signing in does not grant access to private datasets.</p>
        )}
        {state.kind === 'member' && <p>Private bookmarks are available for this account. Membership does not grant access to datasets.</p>}
        {(state.kind === 'member' || state.kind === 'nonmember') && (
          <>
            <p>Each private dataset requires a separate grant for your account and its version. Opening this account page does not request encryption keys.</p>
            <nav aria-label="Private dataset pages">
              <ul className="grid list-disc gap-2 pl-5">
                {PRIVATE_PAGES.map((page) => (
                  <li key={page.href}><a className="underline underline-offset-4" href={page.href}>{page.label}</a></li>
                ))}
              </ul>
            </nav>
          </>
        )}
        {state.kind === 'nonmember' && (
          <div className="grid gap-3 text-muted-foreground">
            <p>Private bookmark membership is unavailable for this account. Dataset grants are checked separately when you choose to load a dataset.</p>
            <p>
              To request access, contact Chirag on{' '}
              <a className="text-foreground underline underline-offset-4" href="https://www.linkedin.com/in/chirag127/">LinkedIn</a>{' '}
              or email <a className="text-foreground underline underline-offset-4" href="mailto:hi@chirag127.com">hi@chirag127.com</a>.
              Include the pages you want to access, your reason, and your intended use. A request does not grant access.
            </p>
          </div>
        )}
        {pending === 'sign-in' && <p className="text-muted-foreground">Completing Google sign-in…</p>}
        {pending === 'sign-out' && <p className="text-muted-foreground">Signing out…</p>}
      </div>
      {(error || state.kind === 'error') && (
        <p role="alert" className="text-destructive">{error || (state.kind === 'error' ? state.message : null)}</p>
      )}
      <div className="flex flex-wrap gap-3">
        {state.kind === 'signed-out' && (
          <button type="button" className={buttonClass} disabled={pending !== null} onClick={() => void logIn()}>Sign in with Google</button>
        )}
        {signedIn && (
          <button type="button" className={buttonClass} disabled={pending !== null} onClick={() => void logOut()}>Sign out</button>
        )}
        {state.kind === 'error' && (
          <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="/account/">Check again</a>
        )}
      </div>
    </div>
  )
}
