#!/usr/bin/env node
/**
 * Uploads the owner's net worth to Firestore at users/{uid}/me/networth, where NetWorthIsland.tsx reads it.
 * The figures never enter this repo or the build.
 *
 *   FIREBASE_SERVICE_ACCOUNT=/path/outside/repo/sa.json \
 *     node scripts/upload-networth.mjs /path/outside/repo/networth.json --uid <firebase-uid> [--dry-run]
 *
 * - The input JSON must sit OUTSIDE this repository; the script refuses otherwise. `*networth*.json` is
 *   also gitignored as a second guard.
 * - The service account path comes from FIREBASE_SERVICE_ACCOUNT (or GOOGLE_APPLICATION_CREDENTIALS).
 *   The key is read locally and used only to get a Google OAuth token. Nothing is printed except field names.
 * - --uid can also come from NETWORTH_UID. --dry-run prints the target path and field names, writes nothing.
 * - No dependencies: Node's crypto signs the JWT, and the Firestore REST API stores the document.
 */
import { createSign } from 'node:crypto'
import { readFileSync, realpathSync } from 'node:fs'
import { dirname, relative, resolve, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** True when `file` resolves (following links) to a path inside `root`. */
export function isInside(file, root = REPO_ROOT) {
  const real = (p) => {
    try { return realpathSync.native(p) } catch { return resolve(p) }
  }
  const rel = relative(real(root).toLowerCase(), real(file).toLowerCase())
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}

/** Converts plain JSON to Firestore REST `Value` objects. */
export function toValue(v) {
  if (v === null || v === undefined) return { nullValue: null }
  if (typeof v === 'boolean') return { booleanValue: v }
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }
  if (typeof v === 'string') return { stringValue: v }
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toValue) } }
  if (typeof v === 'object') return { mapValue: { fields: toFields(v) } }
  throw new TypeError(`Unsupported value type: ${typeof v}`)
}
export const toFields = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, toValue(v)]))

export function parseArgs(argv, env = process.env) {
  const out = { file: '', uid: env.NETWORTH_UID ?? '', dryRun: false }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--uid') out.uid = argv[++i] ?? ''
    else if (a.startsWith('--uid=')) out.uid = a.slice(6)
    else if (a === '--dry-run') out.dryRun = true
    else if (!a.startsWith('--') && !out.file) out.file = a
    else throw new Error(`Unknown argument: ${a}`)
  }
  return out
}

/** Checks everything that needs no network. Throws with a plain message on the first problem. */
export function plan(argv, env = process.env) {
  const args = parseArgs(argv, env)
  if (!args.file) throw new Error('Usage: node scripts/upload-networth.mjs <networth.json> --uid <uid> [--dry-run]')
  const file = resolve(args.file)
  if (isInside(file)) throw new Error(`Refusing: ${args.file} is inside the repository. Move it outside the repo first.`)
  if (!/^[A-Za-z0-9_-]{6,128}$/.test(args.uid)) throw new Error('Pass the owner Firebase uid with --uid or NETWORTH_UID.')
  const saPath = env.FIREBASE_SERVICE_ACCOUNT || env.GOOGLE_APPLICATION_CREDENTIALS || ''
  if (!saPath) throw new Error('Set FIREBASE_SERVICE_ACCOUNT to the service account JSON path.')
  if (isInside(resolve(saPath))) throw new Error('Refusing: the service account file is inside the repository.')
  const data = JSON.parse(readFileSync(file, 'utf8'))
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('The input must be one JSON object.')
  return { ...args, file, saPath: resolve(saPath), data }
}

const b64url = (buf) => Buffer.from(buf).toString('base64url')

async function accessToken(sa, f = fetch) {
  const now = Math.floor(Date.now() / 1000)
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claims = b64url(JSON.stringify({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/datastore',
    aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 600,
  }))
  const signer = createSign('RSA-SHA256')
  signer.update(`${header}.${claims}`)
  const jwt = `${header}.${claims}.${b64url(signer.sign(sa.private_key))}`
  const res = await f(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
  })
  if (!res.ok) throw new Error(`Google token request failed: HTTP ${res.status}`)
  return (await res.json()).access_token
}

export async function main(argv = process.argv.slice(2), env = process.env, f = fetch) {
  const p = plan(argv, env)
  const docPath = `users/${p.uid}/me/networth`
  const fields = Object.keys(p.data)
  console.log(`Target: ${docPath}. Fields: ${fields.join(', ')}.`)
  if (p.dryRun) {
    console.log('Dry run: nothing written.')
    return
  }
  const sa = JSON.parse(readFileSync(p.saPath, 'utf8'))
  if (!sa.client_email || !sa.private_key || !sa.project_id) throw new Error('The service account JSON is missing client_email, private_key or project_id.')
  const token = await accessToken(sa, f)
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(sa.project_id)}/databases/(default)/documents/${docPath}`
  const res = await f(url, {
    method: 'PATCH',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ fields: toFields(p.data) }),
  })
  if (!res.ok) throw new Error(`Firestore write failed: HTTP ${res.status}`)
  console.log(`Wrote ${docPath} (${fields.length} fields).`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err))
    process.exit(1)
  })
}
