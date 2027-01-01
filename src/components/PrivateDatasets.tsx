import { useEffect, useRef, useState } from 'react'
import { authConfigured, subscribeAuth } from '~/lib/auth-client'
import { getPrivateArtifact } from '~/lib/private-artifact'

type Dataset = { id: string; label: string }
type Snapshot = { data: Record<string, unknown> | unknown[]; updatedAt: string }
type State =
  | { kind: 'checking' | 'signed-out' | 'forbidden' | 'loading' | 'missing' | 'error' }
  | { kind: 'ready'; snapshot: Snapshot }

/** Private records are requested at runtime only; this component never imports snapshots. */
export default function PrivateDatasets({ datasets }: { datasets: readonly Dataset[] }) {
  const [selected, setSelected] = useState(datasets[0]?.id ?? '')
  const [state, setState] = useState<State>({ kind: 'checking' })
  const [attempt, setAttempt] = useState(0)
  const generation = useRef(0)
  const activeRead = useRef<AbortController | null>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (!enabled) return
    setState({ kind: 'checking' })
    const unsubscribe = subscribeAuth((user) => {
      const current = ++generation.current
      activeRead.current?.abort()
      activeRead.current = null
      setState({ kind: user ? 'checking' : 'signed-out' })
      if (!user || !selected) return
      const controller = new AbortController()
      activeRead.current = controller
      void (async () => {
        setState({ kind: 'loading' })
        const result = await getPrivateArtifact<Snapshot>(selected, controller.signal)
        if (current !== generation.current) return
        if (result.status === 200 && result.data && result.data.data !== null && typeof result.data.data === 'object' && typeof result.data.updatedAt === 'string') {
          setState({ kind: 'ready', snapshot: result.data })
        } else {
          setState({ kind: result.status === 401 ? 'signed-out' : result.status === 403 ? 'forbidden' : result.status === 404 ? 'missing' : 'error' })
        }
      })()
    })
    return () => {
      ++generation.current
      activeRead.current?.abort()
      activeRead.current = null
      unsubscribe()
    }
  }, [selected, attempt, enabled])

  if (!enabled) return <button type="button" className="my-6 min-h-11 rounded-md border px-4 text-sm" onClick={() => setEnabled(true)}>Load private records</button>

  return (
    <section className="my-6 grid min-w-0 gap-3 rounded-lg border p-4" aria-label="Private records">
      <h2 className="text-lg font-semibold">Private records</h2>
      <label className="grid gap-2 text-sm">
        Saved dataset
        <select className="min-h-11 w-full min-w-0 rounded-md border bg-background px-3" value={selected} onChange={(event) => {
          ++generation.current
          activeRead.current?.abort()
          setState({ kind: 'checking' })
          setSelected(event.target.value)
        }}>
          {datasets.map((dataset) => <option key={dataset.id} value={dataset.id}>{dataset.label}</option>)}
        </select>
      </label>
      <div aria-live="polite" className="text-sm text-muted-foreground">
        {!authConfigured ? <p>Google sign-in is not configured. Private records are unavailable.</p> : <>
          {(state.kind === 'checking' || state.kind === 'loading') && <p>{state.kind === 'checking' ? 'Checking dataset access…' : 'Loading saved records…'}</p>}
          {state.kind === 'signed-out' && <p><a className="underline" href="/account/">Sign in with Google</a> to check this dataset’s access. Signing in does not grant access.</p>}
          {state.kind === 'forbidden' && <p>This account has no grant for this dataset version. Signing in does not grant access.</p>}
          {state.kind === 'missing' && <p>No accessible saved dataset is available. Missing records are not treated as zero or an empty history.</p>}
          {state.kind === 'error' && <p role="alert">The private records could not be read. No cached records are shown.</p>}
        </>}
      </div>
      {state.kind === 'ready' && <>
        <p className="text-sm text-muted-foreground">Saved snapshot updated <time dateTime={state.snapshot.updatedAt}>{state.snapshot.updatedAt}</time>. This is not live activity.</p>
        <p className="text-sm text-muted-foreground">Decrypted records are held in memory, not saved by this page. Keep this view and any copies private. Revoking access cannot erase keys or plaintext already downloaded.</p>
        <pre tabIndex={0} aria-label="Saved dataset JSON" className="max-h-96 overflow-auto rounded-md bg-muted p-3 text-xs">{JSON.stringify(state.snapshot.data, null, 2)}</pre>
      </>}
      {(state.kind === 'error' || state.kind === 'missing' || state.kind === 'ready') && <button className="min-h-11 justify-self-start rounded-md border px-4 text-sm" type="button" onClick={() => {
        ++generation.current
        activeRead.current?.abort()
        setState({ kind: 'checking' })
        setAttempt((value) => value + 1)
      }}>Reload saved records</button>}
    </section>
  )
}
