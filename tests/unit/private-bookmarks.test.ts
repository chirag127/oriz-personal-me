import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'
import type * as Bookmarks from '../../src/lib/private-bookmarks.ts'

// Run the actual bookmark module with an isolated session boundary: no Firebase
// initialization, membership requests, or writes leave the test process.
function bookmarksWithSession(getPrivateSession: () => Promise<unknown>) {
  const source = readFileSync(new URL('../../src/lib/private-bookmarks.ts', import.meta.url), 'utf8')
  const javascript = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText
  const exports = {} as typeof Bookmarks
  runInNewContext(javascript, {
    exports,
    require(name: string) {
      assert.equal(name, './private-artifact')
      return { getPrivateSession }
    },
  })
  return exports
}

function sessionHarness() {
  const accountA = { uid: 'account-a' }
  const accountB = { uid: 'account-b' }
  const auth = { currentUser: accountA as { uid: string } | null }
  const writes: { path: string[]; pins: string[] }[] = []
  const session = {
    status: 200,
    data: {
      auth,
      uid: accountA.uid,
      db: {},
      sdk: {
        doc(_db: unknown, ...path: string[]) { return path },
        serverTimestamp() { return 'server-timestamp' },
        async setDoc(path: string[], value: { pins: string[] }) {
          writes.push({ path, pins: [...value.pins] })
        },
      },
    },
  }
  return { accountA, accountB, auth, writes, session }
}

test('an A-to-B switch during session initialization never writes A pins under B', async () => {
  const { accountA, accountB, auth, writes, session } = sessionHarness()
  const pending = Promise.withResolvers<typeof session>()
  const { savePrivateBookmarks } = bookmarksWithSession(() => pending.promise)
  const saving = savePrivateBookmarks(['/account-a-page'], accountA.uid)

  // Initialization resumes with B as both the authenticated and member account.
  auth.currentUser = accountB
  session.data.uid = accountB.uid
  pending.resolve(session)

  assert.equal(await saving, false)
  assert.deepEqual(writes, [], 'neither account may receive the stale save')
})

test('an unchanged account saves the initiating snapshot to its own document', async () => {
  const { accountA, writes, session } = sessionHarness()
  const pending = Promise.withResolvers<typeof session>()
  const { savePrivateBookmarks } = bookmarksWithSession(() => pending.promise)
  const pins = ['/original']
  const saving = savePrivateBookmarks(pins, accountA.uid)
  pins[0] = '/changed-during-initialization'
  pending.resolve(session)

  assert.equal(await saving, true)
  assert.deepEqual(writes, [{
    path: ['users', 'account-a', 'settings', 'bookmarks'],
    pins: ['/original'],
  }])
})

test('both membership and current identity must still match the initiating account', async () => {
  for (const change of ['membership', 'current-user', 'signed-out'] as const) {
    const { accountA, accountB, auth, writes, session } = sessionHarness()
    if (change === 'membership') session.data.uid = accountB.uid
    else auth.currentUser = change === 'signed-out' ? null : accountB
    const { savePrivateBookmarks } = bookmarksWithSession(async () => session)
    assert.equal(await savePrivateBookmarks(['/private'], accountA.uid), false, change)
    assert.deepEqual(writes, [], change)
  }
})

test('a switch while a bound write is pending is not reported as a successful save', async () => {
  const { accountA, accountB, auth, writes, session } = sessionHarness()
  const writeStarted = Promise.withResolvers<void>()
  const writeFinished = Promise.withResolvers<void>()
  session.data.sdk.setDoc = async (path, value) => {
    writes.push({ path, pins: [...value.pins] })
    writeStarted.resolve()
    await writeFinished.promise
  }
  const { savePrivateBookmarks } = bookmarksWithSession(async () => session)
  const saving = savePrivateBookmarks(['/private'], accountA.uid)
  await writeStarted.promise
  auth.currentUser = accountB
  writeFinished.resolve()

  assert.equal(await saving, false)
  assert.deepEqual(writes, [{
    path: ['users', 'account-a', 'settings', 'bookmarks'],
    pins: ['/private'],
  }])
})

test('invalid pins or missing initiating identity never initialize a session', async () => {
  const { savePrivateBookmarks } = bookmarksWithSession(async () => {
    assert.fail('invalid save must not initialize a session')
  })
  assert.equal(await savePrivateBookmarks(['/../private'], 'account-a'), false)
  assert.equal(await savePrivateBookmarks(['/private'], ''), false)
})
