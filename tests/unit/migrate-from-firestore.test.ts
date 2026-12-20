// Guards for scripts/migrate-from-firestore.mjs. No network: Google and Firestore are faked, wrangler is a stub.
import assert from 'node:assert/strict'
import { generateKeyPairSync } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fromFields, main, plan } from '../../scripts/migrate-from-firestore.mjs'
import { REPO_ROOT } from '../../scripts/upload-networth.mjs'
import { sqliteD1 } from './sqlite-d1.ts'

test('needs a uid and a service account outside the repo', () => {
  assert.throws(() => plan([], { FIREBASE_SERVICE_ACCOUNT: join(tmpdir(), 'sa.json') }), /uid/)
  assert.throws(() => plan(['--uid', 'abcdef123'], {}), /FIREBASE_SERVICE_ACCOUNT/)
  assert.throws(() => plan(['--uid', 'abcdef123'], { FIREBASE_SERVICE_ACCOUNT: join(REPO_ROOT, 'sa.json') }), /inside the repository/)
})

test('converts Firestore values back to JSON', () => {
  assert.deepEqual(
    fromFields({
      a: { integerValue: '1' },
      b: { doubleValue: 1.5 },
      c: { stringValue: 'x' },
      d: { nullValue: null },
      e: { arrayValue: { values: [{ booleanValue: true }] } },
      f: { mapValue: { fields: { g: { integerValue: '2' } } } },
      h: { arrayValue: {} },
    }),
    { a: 1, b: 1.5, c: 'x', d: null, e: [true], f: { g: 2 }, h: [] },
  )
})

test('reads both documents and writes them to D1 in one wrangler call', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'mig-test-'))
  try {
    const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
    const sa = join(dir, 'sa.json')
    writeFileSync(sa, JSON.stringify({ client_email: 'sa@example.iam', project_id: 'demo', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) }))
    const docs: Record<string, unknown> = {
      'users/abcdef123/me/networth': { fields: { total: { integerValue: '7' }, generated: { stringValue: 'dummy' } } },
      'users/abcdef123/me/bookmarks': { fields: { pins: { arrayValue: { values: [{ stringValue: '/now/' }, { stringValue: 'https://evil.example/' }] } } } },
    }
    const f = (async (url: string) => {
      if (url.includes('oauth2')) return Response.json({ access_token: 'fake' })
      const path = decodeURIComponent(url.split('/documents/')[1] ?? '')
      return docs[path] ? Response.json(docs[path]) : new Response('{}', { status: 404 })
    }) as typeof fetch
    let sql = ''
    await main(['--uid', 'abcdef123'], { FIREBASE_SERVICE_ACCOUNT: sa }, f, (args: string[]) => {
      sql = readFileSync(args[args.indexOf('--file') + 1]!, 'utf8')
      return { status: 0 }
    })
    const db = sqliteD1()
    db.raw.exec(sql)
    const nw = db.raw.prepare('SELECT data FROM networth').get() as { data: string }
    const bm = db.raw.prepare('SELECT pins FROM bookmarks').get() as { pins: string }
    assert.deepEqual(JSON.parse(nw.data), { total: 7, generated: 'dummy' })
    assert.deepEqual(JSON.parse(bm.pins), ['/now/'])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
