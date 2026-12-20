// A D1-shaped wrapper around node:sqlite, so the Worker's plain SQL runs in unit tests against a real SQLite.
// It applies every migrations/*.sql file in name order, the same way `wrangler d1 migrations apply` does.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import type { SqlDb, SqlStatement } from '../../worker/store.ts'

const MIGRATIONS = join(import.meta.dirname, '..', '..', 'migrations')

export function sqliteD1(): SqlDb & { raw: DatabaseSync } {
  const raw = new DatabaseSync(':memory:')
  for (const f of readdirSync(MIGRATIONS).filter((n) => n.endsWith('.sql')).sort()) raw.exec(readFileSync(join(MIGRATIONS, f), 'utf8'))
  const statement = (sql: string, values: unknown[] = []): SqlStatement => ({
    bind: (...v: unknown[]) => statement(sql, v),
    first: async <T>() => (raw.prepare(sql).get(...(values as never[])) as T | undefined) ?? null,
    run: async () => raw.prepare(sql).run(...(values as never[])),
  })
  return { raw, prepare: (sql: string) => statement(sql) }
}
