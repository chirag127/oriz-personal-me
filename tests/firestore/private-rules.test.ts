import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, before, beforeEach, test } from 'node:test'
import { setTimeout } from 'node:timers/promises'
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing'
import type { RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, deleteField, doc, getDocFromServer, getDocs, serverTimestamp, setDoc, Timestamp, updateDoc } from 'firebase/firestore'

// Explicit demo project and loopback endpoint: never connect these tests to production.
let env: RulesTestEnvironment
before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-oriz-private',
    firestore: { host: '127.0.0.1', port: 8080, rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8') },
  })
})
after(async () => { await env?.cleanup() })
beforeEach(async () => {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore()
    await Promise.all([
      setDoc(doc(db, 'members/alice'), { enabled: true }),
      setDoc(doc(db, 'members/bob'), { enabled: true }),
      setDoc(doc(db, 'members/disabled'), { enabled: false }),
      setDoc(doc(db, 'access/alice/datasets/finance'), { version: 'v1', artifactPath: '/private-artifacts/opaque.json' }),
      setDoc(doc(db, 'keys/finance/versions/v1/recipients/alice'), { key: 'synthetic-key' }),
      setDoc(doc(db, 'keys/finance/versions/v2/recipients/alice'), { key: 'synthetic-old-key' }),
      setDoc(doc(db, 'users/alice/settings/bookmarks'), { pins: ['/work/'], updatedAt: Timestamp.fromMillis(0) }),
    ])
  })
})
const user = (uid: string, verified = true) => env.authenticatedContext(uid, { email_verified: verified }).firestore()

test('verified owner gets exact membership, grant, active recipient and bookmarks only', async () => {
  const db = user('alice')
  for (const path of ['members/alice', 'access/alice/datasets/finance', 'keys/finance/versions/v1/recipients/alice', 'users/alice/settings/bookmarks']) {
    assert.equal((await assertSucceeds(getDocFromServer(doc(db, path)))).exists(), true)
  }
  const missing = await assertSucceeds(getDocFromServer(doc(user('new-user'), 'members/new-user')))
  assert.equal(missing.exists(), false)
  assert.equal((await assertSucceeds(getDocFromServer(doc(user('disabled'), 'members/disabled')))).data()?.enabled, false)
  assert.equal((await assertSucceeds(getDocFromServer(doc(db, 'access/alice/datasets/missing')))).exists(), false)
  await assertFails(getDocFromServer(doc(db, 'keys/finance/versions/v2/recipients/alice')))
})

test('anonymous, unverified, different UID, missing and disabled membership cannot read private data', async () => {
  for (const db of [env.unauthenticatedContext().firestore(), user('alice', false), user('bob'), user('disabled'), user('new-user')]) {
    for (const path of ['access/alice/datasets/finance', 'keys/finance/versions/v1/recipients/alice', 'users/alice/settings/bookmarks']) {
      await assertFails(getDocFromServer(doc(db, path)))
    }
  }
  for (const uid of ['disabled', 'new-user']) {
    await assertFails(getDocFromServer(doc(user(uid), `access/${uid}/datasets/finance`)))
    await assertFails(getDocFromServer(doc(user(uid), `users/${uid}/settings/bookmarks`)))
  }
  await assertFails(getDocFromServer(doc(user('bob'), 'members/alice')))
})

test('no client can enumerate or modify membership, grants or recipient keys', async () => {
  const db = user('alice')
  for (const path of ['members', 'access/alice/datasets', 'keys/finance/versions/v1/recipients', 'users/alice/settings']) {
    await assertFails(getDocs(collection(db, path)))
  }
  for (const path of ['members/alice', 'access/alice/datasets/finance', 'keys/finance/versions/v1/recipients/alice']) {
    await assertFails(setDoc(doc(db, path), { enabled: true, key: 'replacement' }))
    await assertFails(updateDoc(doc(db, path), { injected: true }))
    await assertFails(deleteDoc(doc(db, path)))
  }
  await assertFails(setDoc(doc(user('new-user'), 'members/new-user'), { enabled: true }))
  await assertFails(getDocFromServer(doc(db, 'users/alice')))
  await assertFails(getDocFromServer(doc(db, 'users/alice/settings/bookmarks/private/data')))
})

test('bookmark create and update accept empty through 100 bounded safe paths', async () => {
  const ref = doc(user('bob'), 'users/bob/settings/bookmarks')
  await assertSucceeds(setDoc(ref, { pins: [], updatedAt: serverTimestamp() }))
  const pins = Array.from({ length: 100 }, (_, i) => `/page-${i}`)
  pins[99] = '/' + 'a'.repeat(499)
  const existingRef = doc(user('alice'), 'users/alice/settings/bookmarks')
  await assertSucceeds(updateDoc(existingRef, { pins, updatedAt: serverTimestamp() }))
  assert.deepEqual((await getDocFromServer(existingRef)).data()?.pins, pins)
  await assertFails(deleteDoc(ref))
})

test('bookmark repeats inside the update interval fail and later updates succeed', async () => {
  const ref = doc(user('bob'), 'users/bob/settings/bookmarks')
  await assertSucceeds(setDoc(ref, { pins: ['/first'], updatedAt: serverTimestamp() }))
  await assertFails(updateDoc(ref, { pins: ['/repeat'], updatedAt: serverTimestamp() }))
  await assertFails(setDoc(ref, { pins: ['/repeat'], updatedAt: serverTimestamp() }))
  assert.deepEqual((await getDocFromServer(ref)).data()?.pins, ['/first'])
  // Integration test: request.time uses the emulator's platform clock, which
  // client-side fake timers cannot advance. Wait past the server-enforced interval.
  await setTimeout(1_100)
  await assertSucceeds(updateDoc(ref, { pins: ['/later'], updatedAt: serverTimestamp() }))
  assert.deepEqual((await getDocFromServer(ref)).data()?.pins, ['/later'])
})

test('full bookmark schema is enforced on both create and update including the last list element', async () => {
  const invalidPins: unknown[] = [null, {}, 'not-a-list', [1], ['//host'], ['/../secret'], ['/a%2fb'], ['/a\\b'], ['/a?x=1'], ['/a#hash'], ['/a b'], ['/ok|/injected'], [...Array(99).fill('/ok'), '/ok|/injected'], ['/' + 'a'.repeat(500)], Array(101).fill('/ok'), [...Array(99).fill('/ok'), 42]]
  const invalidDocuments = invalidPins.map((pins) => ({ pins, updatedAt: serverTimestamp() }))
  invalidDocuments.push(...[
    { pins: [], updatedAt: Timestamp.fromMillis(0) },
    { pins: [], updatedAt: 'now' },
    { pins: [], updatedAt: serverTimestamp(), extra: true },
    { pins: [] },
    { updatedAt: serverTimestamp() },
  ] as typeof invalidDocuments)
  for (const data of invalidDocuments) {
    await assertFails(setDoc(doc(user('bob'), 'users/bob/settings/bookmarks'), data))
    await assertFails(setDoc(doc(user('alice'), 'users/alice/settings/bookmarks'), data))
  }
  await assertFails(updateDoc(doc(user('alice'), 'users/alice/settings/bookmarks'), { pins: deleteField(), updatedAt: serverTimestamp() }))
  for (const db of [user('bob'), user('alice', false), user('disabled'), env.unauthenticatedContext().firestore()]) {
    await assertFails(setDoc(doc(db, 'users/alice/settings/bookmarks'), { pins: [], updatedAt: serverTimestamp() }))
  }
})
