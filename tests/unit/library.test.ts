import assert from 'node:assert/strict'
import { test } from 'node:test'
import { selectMedia, selectReadingBooks } from '../../src/lib/library.ts'

test('each manga shelf selects and interprets its own source', () => {
  const reading = selectMedia([], [], [{ node: { id: 11, title: 'MAL reading', main_picture: { medium: 'mal-cover' } }, list_status: { score: 8 } }], 'manga')
  const completed = selectMedia([], [{ entry: { mal_id: 12, title: 'Jikan completed', images: { jpg: { image_url: 'jikan-cover' } } }, score: 7 }], [], 'manga')
  assert.equal(reading[0]?.title, 'MAL reading')
  assert.equal(reading[0]?.cover, 'mal-cover')
  assert.equal(reading[0]?.href, 'https://myanimelist.net/manga/11')
  assert.equal(completed[0]?.title, 'Jikan completed')
  assert.equal(completed[0]?.cover, 'jikan-cover')
  assert.equal(completed[0]?.href, 'https://myanimelist.net/manga/12')
})

test('AniList takes precedence and uses the explicit medium without chapter metadata', () => {
  const entries = [{ media: { id: 42, title: { romaji: 'Selected manga' }, coverImage: { large: 'anilist-cover' } }, score: 80 }]
  const result = selectMedia(entries, [{ entry: { title: 'fallback' } }], [], 'manga')
  assert.equal(result.length, 1)
  assert.equal(result[0]?.title, 'Selected manga')
  assert.equal(result[0]?.cover, 'anilist-cover')
  assert.equal(result[0]?.href, 'https://anilist.co/manga/42')
  assert.equal(result[0]?.rating, 4)
})

test('reading shelves prefer Hardcover and use source-specific links', () => {
  const hardcover = [{ title: 'Hardcover book', slug: 'hardcover-book', author: 'Author' }]
  const openLibrary = [{ title: 'Open book', key: '/works/OL123W', author: 'Writer' }]
  const selected = selectReadingBooks(hardcover, openLibrary)
  assert.equal(selected.length, 1)
  assert.equal(selected[0]?.title, 'Hardcover book')
  assert.equal(selected[0]?.href, 'https://hardcover.app/books/hardcover-book')
  const fallback = selectReadingBooks([], openLibrary)
  assert.equal(fallback[0]?.title, 'Open book')
  assert.equal(fallback[0]?.href, 'https://openlibrary.org/works/OL123W')
  assert.equal(selectReadingBooks([], [{ title: 'Missing key' }])[0]?.href, undefined)
})
