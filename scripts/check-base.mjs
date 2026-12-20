#!/usr/bin/env node
// Fails when the build still carries the old oriz.in/me base: "/me/" as a path prefix or the text "oriz.in/me".
// Scans every .html, .js, .webmanifest, .xml and .txt file in dist/. Run after `pnpm build`.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const DIST = process.argv[2] ?? 'dist'
// "/me/" right after a quote, "(", "=", whitespace, or a host; not inside a longer path such as /v1/me/ or users/x/me/.
export const PATTERNS = [
  ['oriz.in/me', /oriz\.in\/me\b/],
  ['"/me/" path prefix', /(?:^|["'`(=\s]|\.(?:in|com)|url\()\/me\//],
]

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) return files(p)
    return /\.(html|js|mjs|webmanifest|xml|txt)$/.test(name) ? [p] : []
  })
}

if (!existsSync(DIST)) {
  console.error(`check-base: ${DIST}/ not found. Run pnpm build first.`)
  process.exit(1)
}
const all = files(DIST)
const hits = []
for (const f of all) {
  const text = readFileSync(f, 'utf8')
  for (const [label, re] of PATTERNS) {
    const m = text.match(re)
    if (m) hits.push(`${relative(DIST, f)}: ${label}: ...${text.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ')}...`)
  }
}
if (hits.length) {
  console.error(`check-base FAIL: ${hits.length} hit(s)\n${hits.slice(0, 40).join('\n')}`)
  process.exit(1)
}
console.log(`check-base OK: ${all.length} files, no /me/ prefix and no oriz.in/me.`)
