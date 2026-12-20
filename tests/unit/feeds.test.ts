// Ported from the old chirag127.com tests/unit/feeds.test.ts, adapted to the snapshot shape.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { devPosts, formatDate, orizPosts } from '../../src/lib/feeds.ts'

test('orizPosts keeps https posts and normalises the date', () => {
  const posts = orizPosts([
    { title: 'Tax & you', link: 'https://oriz.in/blog/tax/', date: 'Tue, 08 Dec 2026 10:00:00 GMT' },
    { title: 'No link' },
    { title: 'Insecure', link: 'http://example.com' },
  ])
  assert.deepEqual(posts, [{ title: 'Tax & you', url: 'https://oriz.in/blog/tax/', date: '2026-12-08T10:00:00.000Z', source: 'oriz.in' }])
})

test('devPosts sorts newest first and removes duplicate titles', () => {
  const posts = devPosts([
    { title: 'A', url: 'https://dev.to/a1', published_at: '2025-01-01T00:00:00Z' },
    { title: 'A ', url: 'https://dev.to/a2', published_at: '2025-02-01T00:00:00Z' },
    { title: 'B', url: 'https://dev.to/b', published_at: '2025-03-01T00:00:00Z' },
  ])
  assert.deepEqual(posts.map((p) => p.url), ['https://dev.to/b', 'https://dev.to/a2'])
})

test('bad input gives empty lists, and formatDate handles null', () => {
  assert.deepEqual(orizPosts(null), [])
  assert.deepEqual(devPosts({}), [])
  assert.equal(formatDate(null), '')
  assert.match(formatDate('2026-12-08T23:30:00Z'), /8 Dec 2026/)
})
