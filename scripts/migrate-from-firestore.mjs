#!/usr/bin/env node
/**
 * ONE-TIME move of the owner's data from Firestore (oriz.in Firebase project) to the D1 database `oriz-me`.
 * Reads users/{uid}/me/networth and users/{uid}/me/bookmarks and writes them to the `networth` and
 * `bookmarks` tables with `wrangler d1 execute --remote`. Run it once, by hand, after the D1 migrations.
 *
 *   FIREBASE_SERVICE_ACCOUNT=/path/outside/repo/sa.json \
 *     node scripts/migrate-from-firestore.mjs --uid <firebase-uid> [--database oriz-me] [--dry-run]
 *
 * - The service account path comes from FIREBASE_SERVICE_ACCOUNT (or GOOGLE_APPLICATION_CREDENTIALS) and must
 *   sit outside the repo. The key is used only to get a read-only Google OAuth token.
 * - --uid can also come from NETWORTH_UID. --dry-run reads Firestore and prints field names; writes nothing.
 * - Nothing is printed except document paths, field names and the pin count. No figures.
 * - No dependencies: Node's crypto signs the JWT, the Firestore REST API reads the documents.
 */
import { createSign } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { bookmarksSql, DEFAULT_DATABASE, executeRemote, isInside, networthSql, wranglerRunner } from './upload-networth.mjs'

/** Converts one Firestore REST `Value` back to plain JSON. */
export function fromValue(v) {
  if (!v || typeof v !== 'object') throw new TypeError('Not a Firestore value')
  if ('nullValue' in v) return null
  if ('booleanValue' in v) return v.booleanValue
  if ('integerValue' in v) return Number(v.integerValue)
  if ('doubleValue' in v) return Number(v.doubleValue)
  if ('stringValue' in v) return v.stringValue
  if ('timestampValue' in v) return v.timestampValue
  if ('arrayValue' in v) return (v.arrayValue.values ?? []).map(fromValue)
  if ('mapValue' in v) return fromFields(v.mapValue.fields ?? {})
  throw new TypeError(`Unsupported Firestore value: ${Object.keys(v).join(', ')}`)
}
export const fromFields = (fields) => Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, fromValue(v)]))

export function parseArgs(argv, env = process.env) {
  const out = { uid: env.NETWORTH_UID ?? '', database: env.D1_DATABASE || DEFAULT_DATABASE, dryRun: false }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--uid') out.uid = argv[++i] ?? ''
    else if (a.startsWith('--uid=')) out.uid = a.slice(6)
    else if (a === '--database') out.database = argv[++i] ?? ''
    else if (a.startsWith('--database=')) out.database = a.slice(11)
    else if (a === '--dry-run') out.dryRun = true
    else throw new Error(`Unknown argument: ${a}`)
  }
  return out
}

export function plan(argv, env = process.env) {
  const args = parseArgs(argv, env)
  if (!/^[A-Za-z0-9_-]{6,128}$/.test(args.uid)) throw new Error('Pass the owner Firebase uid with --uid or NETWORTH_UID.')
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(args.database)) throw new Error('The D1 database name must be letters, digits, - or _.')
  const saPath = env.FIREBASE_SERVICE_ACCOUNT || env.GOOGLE_APPLICATION_CREDENTIALS || ''
  if (!saPath) throw new Error('Set FIREBASE_SERVICE_ACCOUNT to the service account JSON path.')
  if (isInside(resolve(saPath))) throw new Error('Refusing: the service account file is inside the repository.')
  return { ...args, saPath: resolve(saPath) }
}

const b64url = (buf) => Buffer.from(buf).toString('base64url')

async function accessToken(sa, f) {
  const now = Math.floor(Date.now() / 1000)
  const tokenUri = sa.token_uri || 'https://oauth2.googleapis.com/token'
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claims = b64url(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/datastore', aud: tokenUri, iat: now, exp: now + 600 }))
  const signer = createSign('RSA-SHA256')
  signer.update(`${header}.${claims}`)
  const jwt = `${header}.${claims}.${b64url(signer.sign(sa.private_key))}`
  const res = await f(tokenUri, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
  })
  if (!res.ok) throw new Error(`Google token request failed: HTTP ${res.status}`)
  return (await res.json()).access_token
}

/** Reads one document as plain JSON, or null when it does not exist. */
export async function readDoc(projectId, docPath, token, f = fetch) {
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/${docPath}`
  const res = await f(url, { headers: { authorization: `Bearer ${token}` } })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Firestore read of ${docPath} failed: HTTP ${res.status}`)
  return fromFields((await res.json()).fields ?? {})
}

/**
 * @param {string[]} [argv]
 * @param {Record<string, string | undefined>} [env]
 * @param {typeof fetch} [f]
 * @param {import('./upload-networth.mjs').Runner} [run]
 */
export async function main(argv = process.argv.slice(2), env = process.env, f = fetch, run = wranglerRunner) {
  const p = plan(argv, env)
  const sa = JSON.parse(readFileSync(p.saPath, 'utf8'))
  if (!sa.client_email || !sa.private_key || !sa.project_id) throw new Error('The service account JSON is missing client_email, private_key or project_id.')
  const token = await accessToken(sa, f)
  const nwPath = `users/${p.uid}/me/networth`
  const bmPath = `users/${p.uid}/me/bookmarks`
  const networth = await readDoc(sa.project_id, nwPath, token, f)
  const bookmarks = await readDoc(sa.project_id, bmPath, token, f)
  const pins = Array.isArray(bookmarks?.pins) ? bookmarks.pins.filter((x) => typeof x === 'string' && /^\/(?![/\\])\S*$/.test(x)) : []

  let sql = ''
  if (networth) {
    console.log(`Read ${nwPath}. Fields: ${Object.keys(networth).join(', ')}.`)
    sql += networthSql(networth)
  } else console.log(`No document at ${nwPath}; networth is left as it is.`)
  if (bookmarks) {
    console.log(`Read ${bmPath}: ${pins.length} pin(s).`)
    sql += bookmarksSql(pins)
  } else console.log(`No document at ${bmPath}; bookmarks are left as they are.`)

  if (!sql) return console.log('Nothing to write.')
  if (p.dryRun) return console.log('Dry run: nothing written.')
  executeRemote(sql, p.database, run)
  console.log(`Wrote ${[networth && 'networth', bookmarks && 'bookmarks'].filter(Boolean).join(' and ')} to D1 ${p.database}.`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err))
    process.exit(1)
  })
}
