#!/usr/bin/env node
/**
 * Uploads the owner's net worth to the D1 database `oriz-me` (table `networth`, one row), where
 * GET /api/me/networth reads it. The figures never enter this repo or the build.
 *
 *   node scripts/upload-networth.mjs /path/outside/repo/networth.json [--database oriz-me] [--dry-run]
 *
 * - The input JSON must sit OUTSIDE this repository; the script refuses otherwise. `*networth*.json` is
 *   also gitignored as a second guard.
 * - It runs `wrangler d1 execute <db> --remote --file <tmp.sql>` with this repo's wrangler.jsonc. Wrangler
 *   must be logged in (`wrangler login`) or have CLOUDFLARE_API_TOKEN set.
 * - `wrangler d1 execute` has no bound parameters, so every value is sent as a hex blob literal cast to
 *   TEXT (sqlText). No quote or SQL in the data can break out of it. The temp file is written to the OS temp
 *   folder, never inside the repo, and deleted afterwards.
 * - Nothing is printed except the target table and the top-level field names. --dry-run writes nothing.
 */
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const DEFAULT_DATABASE = 'oriz-me'

/** True when `file` resolves (following links) to a path inside `root`. */
export function isInside(file, root = REPO_ROOT) {
  const real = (p) => {
    try { return realpathSync.native(p) } catch { return resolve(p) }
  }
  const rel = relative(real(root).toLowerCase(), real(file).toLowerCase())
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}

/** A SQLite TEXT literal that cannot be broken out of: the UTF-8 bytes as hex, cast back to TEXT. */
export const sqlText = (s) => `CAST(X'${Buffer.from(String(s), 'utf8').toString('hex').toUpperCase()}' AS TEXT)`

export const networthSql = (data, now = new Date().toISOString()) =>
  `INSERT INTO networth (id, data, updated_at) VALUES (1, ${sqlText(JSON.stringify(data))}, ${sqlText(now)}) ` +
  'ON CONFLICT (id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at;\n'

export const bookmarksSql = (pins, now = new Date().toISOString()) =>
  `INSERT INTO bookmarks (id, pins, updated_at) VALUES (1, ${sqlText(JSON.stringify(pins))}, ${sqlText(now)}) ` +
  'ON CONFLICT (id) DO UPDATE SET pins = excluded.pins, updated_at = excluded.updated_at;\n'

export function parseArgs(argv, env = process.env) {
  const out = { file: '', database: env.D1_DATABASE || DEFAULT_DATABASE, dryRun: false }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--database') out.database = argv[++i] ?? ''
    else if (a.startsWith('--database=')) out.database = a.slice(11)
    else if (a === '--dry-run') out.dryRun = true
    else if (!a.startsWith('--') && !out.file) out.file = a
    else throw new Error(`Unknown argument: ${a}`)
  }
  return out
}

/** Checks everything that needs no network. Throws with a plain message on the first problem. */
export function plan(argv, env = process.env) {
  const args = parseArgs(argv, env)
  if (!args.file) throw new Error('Usage: node scripts/upload-networth.mjs <networth.json> [--database oriz-me] [--dry-run]')
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(args.database)) throw new Error('The D1 database name must be letters, digits, - or _.')
  const file = resolve(args.file)
  if (isInside(file)) throw new Error(`Refusing: ${args.file} is inside the repository. Move it outside the repo first.`)
  const data = JSON.parse(readFileSync(file, 'utf8'))
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('The input must be one JSON object.')
  return { ...args, file, data }
}

/** @typedef {(args: string[]) => { status: number | null, error?: Error }} Runner */

/**
 * Runs the repo's own wrangler. Output is passed through, it holds no data values (they are in the SQL file).
 * @type {Runner}
 */
export function wranglerRunner(args) {
  const bin = createRequire(import.meta.url).resolve('wrangler/bin/wrangler.js')
  return spawnSync(process.execPath, [bin, ...args, '--config', join(REPO_ROOT, 'wrangler.jsonc')], { cwd: REPO_ROOT, stdio: 'inherit' })
}

/**
 * Writes `sql` to a temp file outside the repo, runs `wrangler d1 execute --remote --file`, deletes the file.
 * @param {string} sql
 * @param {string} database
 * @param {Runner} [run]
 */
export function executeRemote(sql, database, run = wranglerRunner) {
  const dir = mkdtempSync(join(tmpdir(), 'oriz-me-d1-'))
  const file = join(dir, 'write.sql')
  try {
    if (isInside(file)) throw new Error('Refusing: the temp folder is inside the repository.')
    writeFileSync(file, sql, { mode: 0o600 })
    const r = run(['d1', 'execute', database, '--remote', '--yes', '--file', file])
    if (r.error) throw r.error
    if (r.status !== 0) throw new Error(`wrangler d1 execute failed (exit ${r.status}).`)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

/**
 * @param {string[]} [argv]
 * @param {Record<string, string | undefined>} [env]
 * @param {Runner} [run]
 */
export async function main(argv = process.argv.slice(2), env = process.env, run = wranglerRunner) {
  const p = plan(argv, env)
  console.log(`Target: D1 ${p.database}, table networth. Fields: ${Object.keys(p.data).join(', ')}.`)
  if (p.dryRun) {
    console.log('Dry run: nothing written.')
    return
  }
  executeRemote(networthSql(p.data), p.database, run)
  console.log(`Wrote networth in ${p.database} (${Object.keys(p.data).length} fields).`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err))
    process.exit(1)
  })
}
