// Guards for scripts/upload-networth.mjs. No network, no Cloudflare and no real figures: every value is a dummy.
// The generated SQL is applied to an in-memory SQLite with the real migrations, so it is proven to run.
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { bookmarksSql, isInside, main, networthSql, plan, REPO_ROOT, sqlText } from '../../scripts/upload-networth.mjs'
import { sqliteD1 } from './sqlite-d1.ts'

function outside(content: string) {
  const dir = mkdtempSync(join(tmpdir(), 'nw-test-'))
  const file = join(dir, 'networth.json')
  writeFileSync(file, content)
  return { dir, file, done: () => rmSync(dir, { recursive: true, force: true }) }
}

test('refuses an input file inside the repository', () => {
  const inside = join(REPO_ROOT, 'networth-dummy.json')
  assert.equal(isInside(inside), true)
  assert.throws(() => plan([inside]), /inside the repository/)
})

test('accepts an input file outside the repository and parses it', () => {
  const t = outside(JSON.stringify({ total: 1, generated: 'x' }))
  try {
    const p = plan([t.file, '--dry-run'])
    assert.equal(p.dryRun, true)
    assert.equal(p.database, 'oriz-me')
    assert.deepEqual(Object.keys(p.data), ['total', 'generated'])
  } finally {
    t.done()
  }
})

test('refuses input that is not one JSON object', () => {
  const t = outside('[1,2]')
  try {
    assert.throws(() => plan([t.file]), /one JSON object/)
  } finally {
    t.done()
  }
})

test('the old Firestore --uid flag is gone', () => {
  assert.throws(() => plan([join(tmpdir(), 'x.json'), '--uid', 'abcdef123']), /Unknown argument/)
})

test('sqlText hex-encodes, so quotes and SQL in the data cannot break out', () => {
  assert.equal(sqlText("a'b"), "CAST(X'612762' AS TEXT)")
  const db = sqliteD1()
  const evil = { note: "'); DROP TABLE networth; --", total: 1.5, list: ['₹ dummy'] }
  db.raw.exec(networthSql(evil, '2026-01-01T00:00:00.000Z'))
  db.raw.exec(networthSql(evil, '2026-01-02T00:00:00.000Z'))
  const row = db.raw.prepare('SELECT data, updated_at FROM networth WHERE id = 1').get() as { data: string; updated_at: string }
  assert.deepEqual(JSON.parse(row.data), evil)
  assert.equal(row.updated_at, '2026-01-02T00:00:00.000Z')
})

test('bookmarksSql writes the pins row', () => {
  const db = sqliteD1()
  db.raw.exec(bookmarksSql(['/now/'], '2026-01-01T00:00:00.000Z'))
  const row = db.raw.prepare('SELECT pins FROM bookmarks WHERE id = 1').get() as { pins: string }
  assert.deepEqual(JSON.parse(row.pins), ['/now/'])
})

test('main runs wrangler d1 execute --remote with a temp SQL file outside the repo, then deletes it', async () => {
  const t = outside(JSON.stringify({ total: 2 }))
  const seen: { args: string[]; sql: string; existed: boolean }[] = []
  try {
    await main([t.file], {}, (args: string[]) => {
      const file = args[args.indexOf('--file') + 1]!
      seen.push({ args, sql: readFileSync(file, 'utf8'), existed: existsSync(file) })
      assert.equal(isInside(file), false)
      return { status: 0, stdout: '', stderr: '' }
    })
    assert.equal(seen.length, 1)
    const { args, sql } = seen[0]!
    assert.deepEqual(args.slice(0, 5), ['d1', 'execute', 'oriz-me', '--remote', '--yes'])
    assert.match(sql, /^INSERT INTO networth/)
    assert.doesNotMatch(sql, /"total"/)
    const file = args[args.indexOf('--file') + 1]!
    assert.equal(existsSync(file), false)
  } finally {
    t.done()
  }
})

test('main with --dry-run runs nothing', async () => {
  const t = outside(JSON.stringify({ total: 2 }))
  try {
    await main([t.file, '--dry-run'], {}, () => assert.fail('wrangler must not run'))
  } finally {
    t.done()
  }
})

test('any networth JSON in the repo is gitignored', () => {
  const out = execSync('git check-ignore networth.json data/my-networth.json', { cwd: REPO_ROOT, encoding: 'utf8' })
  assert.match(out, /networth\.json/)
  assert.match(out, /my-networth\.json/)
})
