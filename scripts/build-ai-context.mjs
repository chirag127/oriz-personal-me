/**
 * Builds /ai/context.json and the public LLM reading guides from reviewed sources.
 *
 * One record per fact, each small enough that a dozen fit in a prompt. The chat
 * widget scores records against the question with plain term overlap and sends
 * the best few; nothing here is paraphrased by a model, so a stale snapshot shows
 * as stale rather than as a confident invention.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs'
import { join } from 'path'

const DATA = 'public/data'
const OUT = 'public/ai/context.json'
const read = (f) => {
  const p = join(DATA, f)
  if (!existsSync(p)) return null
  try { return JSON.parse(readFileSync(p, 'utf-8')) } catch { return null }
}
const arr = (f) => { const d = read(f); return Array.isArray(d) ? d : [] }

const records = []
const add = (title, url, text) => {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim()
  // Site is served at the root of chirag127.com; every link is root-relative.
  const u = url.startsWith('/') ? url : `/${url}`
  if (clean) records.push({ t: title, u, x: clean.slice(0, 600) })
}

// ── Reviewed résumé: the source of professional facts ──────────────────────
const resume = readFileSync('resume/cv.md', 'utf-8').trim()
const email = process.env.PUBLIC_OWNER_EMAIL || 'hi@chirag127.com'
const publicResume = resume.replaceAll('hi@chirag127.com', email)
add('Contact', '/contact/', `Contact Chirag Singhal at ${email}. Hiring availability, rates, notice periods, and start dates are not established; ask directly by email.`)
add('What the site is', '/', 'chirag127.com is a personal portfolio and media dashboard. Public pages use committed data snapshots, which may be stale or unavailable. Owner-only account and financial pages are private and are not part of this corpus.')
add('Review limits', '/resume/', 'Employment, education, honors, and learning are self-reported résumé records. No employer, university, or certification issuer attestation was performed. Public source review does not establish live interoperability, upstream test results, performance metrics, or sole authorship of upstream products. Archived projects are labeled archived.')

let section = 'Résumé'
let topic = 'Chirag Singhal'
for (const block of publicResume.split(/\n\s*\n/)) {
  const heading = block.match(/^(#{1,3}) (.+)$/)
  if (heading) {
    if (heading[1].length <= 2) section = heading[2]
    topic = heading[2]
    continue
  }
  // Keep individual bullets retrievable rather than truncating an entire section.
  const facts = block.startsWith('- ') ? block.split(/\n(?=- )/) : [block]
  for (const fact of facts) add(`${section}: ${topic}`, '/resume/', fact)
}

// ── Books ──────────────────────────────────────────────────────────────────
const bookLine = (b) => {
  const t = b.title ?? b.book?.title ?? ''
  const a = b.author ?? b.author_name ?? b.contributions?.map((c) => c.author?.name).join(', ') ?? ''
  return a ? `${t} by ${a}` : t
}
for (const [file, label, url] of [
  ['hardcover-read.json', 'Books read', '/library/books/read/'],
  ['hardcover-want.json', 'Books on the want-to-read shelf', '/library/books/want-to-read/'],
  ['hardcover-reading.json', 'Books currently being read', '/library/books/reading/'],
]) {
  const rows = arr(file).map(bookLine).filter(Boolean)
  if (rows.length) add(label, url, `${rows.length}: ${rows.join('; ')}`)
}

// ── Anime, manga, film, TV ─────────────────────────────────────────────────
for (const [file, label, url] of [
  ['anilist-anime-completed.json', 'Anime finished', '/library/anime/completed/'],
  ['anilist-anime-plan.json', 'Anime planned', '/library/anime/plan-to-watch/'],
  ['anilist-manga-completed.json', 'Manga finished', '/library/manga/completed/'],
  ['trakt-movies.json', 'Films watched', '/library/movies/watched/'],
  ['trakt-shows.json', 'TV shows tracked', '/library/tv/'],
]) {
  const rows = arr(file).map((r) => r.title ?? r.movie?.title ?? r.show?.title ?? '').filter(Boolean)
  if (rows.length) add(label, url, `${rows.length}: ${rows.slice(0, 40).join(', ')}`)
}

// ── Writing and video ──────────────────────────────────────────────────────
const posts = arr('blog-posts.json').slice(0, 15)
if (posts.length) add('Blog posts', '/writing/', posts.map((p) => p.title).filter(Boolean).join('; '))
const devto = arr('devto-articles.json').slice(0, 15)
if (devto.length) add('Dev.to articles', '/writing/', devto.map((p) => p.title).filter(Boolean).join('; '))
const yt = arr('youtube-recent.json').slice(0, 15)
if (yt.length) add('Recent YouTube videos', '/library/videos/', yt.map((v) => v.title ?? v.snippet?.title).filter(Boolean).join('; '))

// ── Sources, so the assistant can answer "why is this empty" ────────────────
add('Data sources', '/sources/', 'Library records come from committed third-party snapshots, not a live availability check. Each service may be stale, empty, or unavailable independently. See /sources/ for recorded source status; do not infer current availability or completeness from this corpus.')

mkdirSync('public/ai', { recursive: true })
writeFileSync(OUT, JSON.stringify(records, null, 0))
const bytes = JSON.stringify(records).length
console.log(`  ✓ ${OUT} — ${records.length} records, ${(bytes / 1024).toFixed(1)} KB`)

const guide = `# chirag127.com — Chirag Singhal

> Software engineer working across backend development, full-stack applications, and applied AI. Professional facts below come from the reviewed résumé; personal media data is a snapshot, not a live guarantee.

## Read first
- [Résumé](https://chirag127.com/resume/): current professional summary, experience, projects, and selected merged contributions.
- [Full professional text](https://chirag127.com/llms-full.txt): reviewed résumé and site context, not a complete export of every page.
- [About](https://chirag127.com/about/): education and background.
- [Career](https://chirag127.com/work/career/): employment history.
- [Projects](https://chirag127.com/work/projects/): personal projects; archived work is labeled.
- [Skills](https://chirag127.com/work/skills/): skills connected to employment or reviewed source.
- [Open source](https://chirag127.com/work/open-source/): selected contributions and public repositories.
- [Contact](https://chirag127.com/contact/): ${email}.

## Other public sections
- [Library](https://chirag127.com/library/): personal media shelves from committed third-party snapshots.
- [Sources](https://chirag127.com/sources/): recorded feed status and provenance.
- [Writing](https://chirag127.com/writing/): article snapshots and links.
- [AI guide](https://chirag127.com/twin/): optional third-party AI using public reference context, not a trained replica of the owner.

## Boundaries
Employment, education, honors, and learning are self-reported. No employer, university, or certification issuer attestation was performed. Reviewed public source is not proof of executed upstream tests, live provider compatibility, impact metrics, or sole authorship. Hiring availability, rates, and start dates are not established; ask by email.

Public pages require no account. Owner-only account, financial, and API surfaces are not public content and are not included here. The site uses Astro and React with Cloudflare Workers; this guide does not expose private records.

[Source repository](https://github.com/chirag127/oriz-personal-me)
`
writeFileSync('public/llms.txt', guide)
writeFileSync('public/llms-full.txt', `${guide}\n## Reviewed résumé\n\n${publicResume}\n`)
console.log('  Updated public/llms.txt and public/llms-full.txt from resume/cv.md')
