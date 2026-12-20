// Owner data in SQL (D1 now; any SQLite-compatible driver later). Plain SQL, tables from migrations/.
// Each table holds one row (id = 1): this site has one owner.

/** The part of the D1 API this module uses. D1Database fits it; tests pass node:sqlite behind the same shape. */
export interface SqlStatement {
  bind(...values: unknown[]): SqlStatement
  first<T = Record<string, unknown>>(): Promise<T | null>
  run(): Promise<unknown>
}
export interface SqlDb {
  prepare(sql: string): SqlStatement
}

export interface Stored<T> {
  value: T
  updatedAt: string
}

export async function readNetworth(db: SqlDb): Promise<Stored<Record<string, unknown>> | null> {
  const row = await db.prepare('SELECT data, updated_at FROM networth WHERE id = 1').first<{ data: string; updated_at: string }>()
  return row ? { value: JSON.parse(row.data) as Record<string, unknown>, updatedAt: row.updated_at } : null
}

export async function writeNetworth(db: SqlDb, data: Record<string, unknown>, now = new Date().toISOString()) {
  await db
    .prepare('INSERT INTO networth (id, data, updated_at) VALUES (1, ?, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at')
    .bind(JSON.stringify(data), now)
    .run()
}

export async function readBookmarks(db: SqlDb): Promise<Stored<string[]>> {
  const row = await db.prepare('SELECT pins, updated_at FROM bookmarks WHERE id = 1').first<{ pins: string; updated_at: string }>()
  return row ? { value: JSON.parse(row.pins) as string[], updatedAt: row.updated_at } : { value: [], updatedAt: '' }
}

export async function writeBookmarks(db: SqlDb, pins: string[], now = new Date().toISOString()) {
  await db
    .prepare('INSERT INTO bookmarks (id, pins, updated_at) VALUES (1, ?, ?) ON CONFLICT (id) DO UPDATE SET pins = excluded.pins, updated_at = excluded.updated_at')
    .bind(JSON.stringify(pins), now)
    .run()
}

/** A pin is a root-relative path on this site: "/now/", never "//host" or "https://". */
export const isPin = (p: unknown): p is string => typeof p === 'string' && p.length <= 200 && /^\/(?![/\\])[^\s]*$/.test(p)
export const MAX_PINS = 100
