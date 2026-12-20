// Guards for scripts/upload-networth.mjs. No network and no real figures: every value here is a dummy.
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { isInside, plan, REPO_ROOT, toFields } from '../../scripts/upload-networth.mjs'

const ENV = { FIREBASE_SERVICE_ACCOUNT: join(tmpdir(), 'not-in-repo-sa.json') }

test('refuses an input file inside the repository', () => {
  const inside = join(REPO_ROOT, 'networth-dummy.json')
  assert.equal(isInside(inside), true)
  assert.throws(() => plan([inside, '--uid', 'abcdef123'], ENV), /inside the repository/)
})

test('accepts an input file outside the repository and parses it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'nw-test-'))
  try {
    const file = join(dir, 'networth.json')
    writeFileSync(file, JSON.stringify({ total: 1, generated: 'x' }))
    const p = plan([file, '--uid', 'abcdef123', '--dry-run'], ENV)
    assert.equal(p.dryRun, true)
    assert.deepEqual(Object.keys(p.data), ['total', 'generated'])
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('refuses a service account file inside the repository', () => {
  const dir = mkdtempSync(join(tmpdir(), 'nw-test-'))
  try {
    const file = join(dir, 'networth.json')
    writeFileSync(file, '{}')
    assert.throws(() => plan([file, '--uid', 'abcdef123'], { FIREBASE_SERVICE_ACCOUNT: join(REPO_ROOT, 'sa.json') }), /service account/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('requires a uid', () => {
  assert.throws(() => plan([join(tmpdir(), 'x.json')], ENV), /uid/)
})

test('converts JSON to Firestore values', () => {
  assert.deepEqual(toFields({ a: 1, b: 1.5, c: 'x', d: null, e: [true], f: { g: 2 } }), {
    a: { integerValue: '1' },
    b: { doubleValue: 1.5 },
    c: { stringValue: 'x' },
    d: { nullValue: null },
    e: { arrayValue: { values: [{ booleanValue: true }] } },
    f: { mapValue: { fields: { g: { integerValue: '2' } } } },
  })
})

test('any networth JSON in the repo is gitignored', () => {
  const out = execSync('git check-ignore networth.json data/my-networth.json', { cwd: REPO_ROOT, encoding: 'utf8' })
  assert.match(out, /networth\.json/)
  assert.match(out, /my-networth\.json/)
})
