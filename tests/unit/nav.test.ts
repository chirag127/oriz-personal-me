import assert from 'node:assert/strict'
import { test } from 'node:test'
import { sidebarGroups } from '../../src/lib/nav.ts'

const openSections = (path: string) => sidebarGroups(path).filter((group) => group.open).map((group) => group.label)

test('legacy project and contact routes open their corresponding sidebar sections', () => {
  for (const path of ['/projects', '/projects/', '/projects/example/']) assert.deepEqual(openSections(path), ['Work'])
  for (const path of ['/contact', '/contact/', '/contact/example/']) assert.deepEqual(openSections(path), ['Connect'])
})

test('section membership respects path segment boundaries', () => {
  for (const path of ['/projects-old/', '/contacting/', '/workshop/', '/connections/']) assert.deepEqual(openSections(path), [])
  assert.deepEqual(openSections('/work/projects/'), ['Work'])
  assert.deepEqual(openSections('/connect/contact/'), ['Connect'])
})
