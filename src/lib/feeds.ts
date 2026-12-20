// Writing feeds, ported from the old chirag127.com site (src/lib/feeds.ts). The build never fetches:
// scripts/fetch-data.ts saves the oriz.in blog RSS to public/data/blog-posts.json and DEV articles to
// public/data/devto-articles.json, and the /writing/ page reads those snapshots.
export interface Post {
  title: string
  url: string
  date: string | null
  source: 'oriz.in' | 'DEV'
}

const iso = (raw: unknown): string | null => {
  if (typeof raw !== 'string' || !raw) return null
  const d = new Date(raw)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

/** oriz.in blog snapshot rows ({ title, link, date }) to posts. Only https links. */
export function orizPosts(rows: unknown): Post[] {
  if (!Array.isArray(rows)) return []
  return rows
    .map((r: any) => ({ title: String(r?.title ?? '').trim(), url: String(r?.link ?? ''), date: iso(r?.date), source: 'oriz.in' as const }))
    .filter((p) => p.title && /^https:\/\//.test(p.url))
}

/** DEV articles, newest first, one entry per title (DEV has some duplicate posts). */
export function devPosts(rows: unknown): Post[] {
  if (!Array.isArray(rows)) return []
  const seen = new Set<string>()
  return [...rows]
    .sort((a: any, b: any) => Date.parse(b?.published_at ?? '') - Date.parse(a?.published_at ?? ''))
    .filter((a: any) => {
      const key = String(a?.title ?? '').trim().toLowerCase()
      if (!key || seen.has(key)) return false
      seen.add(key)
      return /^https:\/\//.test(String(a?.url ?? ''))
    })
    .map((a: any) => ({ title: String(a.title).trim(), url: String(a.url), date: iso(a.published_at), source: 'DEV' as const }))
}

export function formatDate(value: string | null): string {
  if (!value) return ''
  return new Date(value).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
}
