import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export type Medium = 'anime' | 'manga'
export type LibraryItem = { title: string; cover?: string; href?: string; sub?: string; rating?: number | null; score?: number; color?: string | null }
type RecordValue = Record<string, unknown>
const object = (value: unknown): RecordValue => value && typeof value === 'object' && !Array.isArray(value) ? value as RecordValue : {}
const text = (value: unknown): string | undefined => typeof value === 'string' && value ? value : undefined
const number = (value: unknown): number | undefined => typeof value === 'number' && Number.isFinite(value) ? value : undefined

export function loadLibraryList(file: string): unknown[] {
  try {
    const data: unknown = JSON.parse(readFileSync(join(process.cwd(), 'public/data', file), 'utf8'))
    return Array.isArray(data) ? data : []
  } catch { return [] }
}

export function selectMedia(anilist: unknown[], jikan: unknown[], mal: unknown[], medium: Medium): LibraryItem[] {
  const source = anilist.length ? 'anilist' : jikan.length ? 'jikan' : 'mal'
  const list = source === 'anilist' ? anilist : source === 'jikan' ? jikan : mal
  return list.map((value) => {
    const item = object(value)
    if (source === 'anilist') {
      const media = object(item.media), title = object(media.title), cover = object(media.coverImage)
      const id = number(media.id), score = number(item.score)
      const count = number(medium === 'anime' ? media.episodes : media.chapters)
      return {
        title: text(title.english) || text(title.romaji) || '',
        cover: text(cover.large) || text(cover.medium),
        href: id ? `https://anilist.co/${medium}/${id}` : undefined,
        score, rating: score ? score / 20 : null,
        sub: count ? `${count} ${medium === 'anime' ? 'episodes' : 'chapters'}` : undefined,
      }
    }
    const entry = object(source === 'jikan' ? item.entry : item.node)
    const id = number(source === 'jikan' ? entry.mal_id : entry.id)
    const score = number(source === 'jikan' ? item.score : object(item.list_status).score)
    const jpg = object(object(entry.images).jpg), picture = object(entry.main_picture)
    return {
      title: text(entry.title) || '',
      cover: source === 'jikan' ? text(jpg.image_url) : text(picture.large) || text(picture.medium),
      href: id ? `https://myanimelist.net/${medium}/${id}` : undefined,
      score, rating: score ? score / 2 : null,
    }
  })
}

export function mediaShelf(medium: Medium, status: string): LibraryItem[] {
  return selectMedia(loadLibraryList(`anilist-${medium}-${status}.json`), loadLibraryList(`jikan-${medium}-${status}.json`), loadLibraryList(`mal-${medium}-${status}.json`), medium)
}

export function selectReadingBooks(hardcover: unknown[], openLibrary: unknown[]): LibraryItem[] {
  const isHardcover = hardcover.length > 0
  return (isHardcover ? hardcover : openLibrary).map((value) => {
    const book = object(value), slug = text(book.slug), key = text(book.key)
    return {
      title: text(book.title) || '', cover: text(book.cover), sub: text(book.author),
      color: text(book.color), rating: number(book.rating),
      href: isHardcover ? (slug ? `https://hardcover.app/books/${slug}` : undefined)
        : (key?.startsWith('/works/') ? `https://openlibrary.org${key}` : undefined),
    }
  })
}

export function readingBooks(): LibraryItem[] {
  return selectReadingBooks(loadLibraryList('hardcover-reading.json'), loadLibraryList('ol-reading.json'))
}
