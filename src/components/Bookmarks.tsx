// Owner's pinned pages, stored in D1 through /api/me/bookmarks (behind Cloudflare Access).
// Visitors see nothing: the whole section renders only after the API answers 200.
import { useEffect, useRef, useState } from 'react'
import { meGet, mePut } from '~/lib/me-api'

const PAGES = [
  { href: '/work/projects/', label: 'Projects' },
  { href: '/wakatime/', label: 'Coding activity' },
  { href: '/library/music/', label: 'Music' },
  { href: '/now/', label: 'Now' },
  { href: '/work/open-source/', label: 'Open source' },
]

export default function Bookmarks() {
  const [pins, setPins] = useState<string[] | null>(null)
  const [note, setNote] = useState('Saved to your private store.')
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)

  useEffect(() => {
    let live = true
    meGet<{ pins?: unknown }>('bookmarks').then((r) => {
      if (!live || r.status !== 200) return
      const list = Array.isArray(r.data?.pins) ? r.data.pins.filter((x): x is string => typeof x === 'string') : []
      setPins(list)
    })
    return () => {
      live = false
    }
  }, [])

  if (!pins) return null

  async function toggle(href: string) {
    if (!pins || savingRef.current) return
    savingRef.current = true
    setSaving(true)
    const next = pins.includes(href) ? pins.filter((p) => p !== href) : [...pins, href]
    setPins(next)
    setNote('Saving…')
    const saved = await mePut('bookmarks', { pins: next })
    if (!saved) setPins(pins)
    setNote(saved ? 'Saved to your private store.' : 'Saving failed. Try again.')
    savingRef.current = false
    setSaving(false)
  }

  return (
    <section className="section-block" data-me-bookmarks>
      <h2 className="kicker">Your channel · owner only</h2>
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
