// Cloudflare Web Analytics is the only analytics on chirag127.com. It loads with no consent step on public pages
// and never on the Access-protected owner pages.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { beaconToken, isOwnerPath } from '../../src/lib/beacon.ts'

test('owner paths are /account and /networth with or without a trailing part', () => {
  for (const p of ['/account', '/account/', '/account/x/', '/networth', '/networth/', '/networth/a']) assert.equal(isOwnerPath(p), true, p)
  for (const p of ['/', '/now/', '/accounts-of-war/', '/networthy/', '/work/networth/']) assert.equal(isOwnerPath(p), false, p)
})

test('the beacon token is used on public pages only', () => {
  assert.equal(beaconToken('/', 'abcdef1234'), 'abcdef1234')
  assert.equal(beaconToken('/networth/', 'abcdef1234'), null)
  assert.equal(beaconToken('/account/', 'abcdef1234'), null)
})

test('an empty or malformed token loads nothing', () => {
  assert.equal(beaconToken('/', ''), null)
  assert.equal(beaconToken('/', undefined), null)
  assert.equal(beaconToken('/', 'bad token"><script>'), null)
  assert.equal(beaconToken('/', '  abcdef1234  '), 'abcdef1234')
})
