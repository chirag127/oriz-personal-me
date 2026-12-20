// public/_redirects is served by the assets layer (astro preview ignores it, so it is checked here).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

const lines = readFileSync(join(import.meta.dirname, '..', '..', 'public', '_redirects'), 'utf8')
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'))
  .map((l) => l.split(/\s+/))

test('/sign-in/ moved to /account/ with a 301', () => {
  for (const from of ['/sign-in', '/sign-in/']) assert.deepEqual(lines.find((l) => l[0] === from), [from, '/account/', '301'])
})

test('the old /me/ redirects are kept', () => {
  assert.ok(lines.some((l) => l[0] === '/me/*' && l[1] === '/:splat' && l[2] === '301'))
})

test('no redirect rule touches /api/', () => {
  assert.equal(lines.filter((l) => l[0]?.startsWith('/api')).length, 0)
})
