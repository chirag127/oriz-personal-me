// Pinned pages. Stored in this browser; synced to users/{uid}/me/bookmarks when signed in.
import { AuthProvider, useOptionalUser } from '@chirag127/auth/react'
import { useEffect, useState } from 'react'
import { firebaseConfig, userDoc } from '~/lib/auth'

const KEY = 'oriz-me:pins'
const PAGES = [
  { href: '/work/projects/', label: 'Projects' },
  { href: '/wakatime/', label: 'Coding activity' },
  { href: '/library/music/', label: 'Music' },
  { href: '/now/', label: 'Now' },
  { href: '/work/open-source/', label: 'Open source' },
]

const readLocal = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function Panel() {
  const uid = useOptionalUser()?.user?.uid
  const [pins, setPins] = useState<string[]>([])
  const [note, setNote] = useState('Saved in this browser.')

  useEffect(() => setPins(readLocal()), [])
  useEffect(() => {
    if (!uid) return
    userDoc(uid, 'me', 'bookmarks')
      .then((d) => d.read<{ pins?: string[] }>())
      .then((d) => {
        if (d?.pins) setPins(d.pins)
        setNote('Synced to your Oriz account.')
      })
      .catch(() => setNote('Sync is unavailable. Pins stay in this browser.'))
  }, [uid])

  async function toggle(href: string) {
    const next = pins.includes(href) ? pins.filter((p) => p !== href) : [...pins, href]
    setPins(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {}
    if (!uid) return
    try {
      await (await userDoc(uid, 'me', 'bookmarks')).write({ pins: next })
      setNote('Synced to your Oriz account.')
    } catch {
      setNote('Sync failed. Pins stay in this browser.')
    }
  }

  return (
    <div className="grid gap-2">
      {PAGES.map((p) => (
        <label key={p.href} className="flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm hover:bg-muted">
          <input type="checkbox" className="size-4 accent-primary" checked={pins.includes(p.href)} onChange={() => toggle(p.href)} />
          {p.label}
        </label>
      ))}
      <p className="text-xs text-muted-foreground">
        {note} {!uid && <a className="underline underline-offset-4" href="/sign-in/">Sign in to sync</a>}
      </p>
    </div>
  )
}

export default function Bookmarks() {
  if (!firebaseConfig) return <Panel />
  return (
    <AuthProvider firebaseConfig={firebaseConfig}>
      <Panel />
    </AuthProvider>
  )
}
