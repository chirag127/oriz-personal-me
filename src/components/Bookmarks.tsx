// Bookmarks are read and written directly through membership-protected Firestore.
// Visitors see nothing: the section renders only after an authorized read.
import { useEffect, useRef, useState } from 'react'
import { getPrivateBookmarks, savePrivateBookmarks } from '~/lib/private-bookmarks'
import { subscribeAuth } from '~/lib/auth-client'

const PAGES = [
  { href: '/work/projects/', label: 'Projects' },
  { href: '/wakatime/', label: 'Coding activity' },
  { href: '/library/music/', label: 'Music' },
  { href: '/now/', label: 'Now' },
  { href: '/work/open-source/', label: 'Open source' },
]

export default function Bookmarks() {
  const [bookmarks, setBookmarks] = useState<{ uid: string; pins: string[]; generation: number } | null>(null)
  const [note, setNote] = useState('Saved to your private store.')
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)
  const generation = useRef(0)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (!enabled) return
    const unsubscribe = subscribeAuth((user) => {
      const current = ++generation.current
      setBookmarks(null)
      setNote('Saved to your private store.')
      savingRef.current = false
      setSaving(false)
      if (!user) return
      void getPrivateBookmarks().then((r) => {
        if (current !== generation.current || r.status !== 200) return
        const list = Array.isArray(r.data?.pins) ? r.data.pins.filter((x): x is string => typeof x === 'string') : []
        setBookmarks({ uid: user.uid, pins: list, generation: current })
      })
    })
    return () => {
      ++generation.current
      unsubscribe()
    }
  }, [enabled])

  if (!enabled) return <button type="button" className="min-h-11 rounded-md border px-4 text-sm" onClick={() => setEnabled(true)}>Load private bookmarks</button>
  if (!bookmarks) return null
  const { pins } = bookmarks

  async function toggle(href: string) {
    if (!bookmarks || bookmarks.generation !== generation.current || savingRef.current) return
    const current = bookmarks.generation
    savingRef.current = true
    setSaving(true)
    const next = pins.includes(href) ? pins.filter((p) => p !== href) : [...pins, href]
    setBookmarks({ ...bookmarks, pins: next })
    setNote('Saving…')
    const saved = await savePrivateBookmarks(next, bookmarks.uid)
    if (current !== generation.current) return
    if (!saved) setBookmarks(bookmarks)
    setNote(saved ? 'Saved to your private store.' : 'Saving failed. Try again.')
    savingRef.current = false
    setSaving(false)
  }

  return (
    <section className="section-block" data-me-bookmarks>
      <h2 className="kicker">Your channel · private bookmarks</h2>
      <div className="card pin-card">
        <p className="pin-note">Pinned pages. Only you see this section.</p>
        <div className="grid gap-2">
          {PAGES.map((p) => (
            <label key={p.href} className="flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm hover:bg-muted">
              <input type="checkbox" className="size-4 accent-primary" checked={pins.includes(p.href)} disabled={saving} onChange={() => toggle(p.href)} />
              {p.label}
            </label>
          ))}
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {note}
          </p>
        </div>
      </div>
    </section>
  )
}
