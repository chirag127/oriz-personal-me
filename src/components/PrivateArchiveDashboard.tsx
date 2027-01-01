import { useEffect, useRef, useState } from 'react'
import { authConfigured, subscribeAuth } from '~/lib/auth-client'
import { getPrivateArtifact } from '~/lib/private-artifact'

const MAX_BYTES = 1024 * 1024
const MAX_ROWS = 2000
const DATASETS = [
  ['gmail-profile', 'Email profile'], ['gmail-inbox', 'Saved inbox records'],
  ['calendar-events', 'Calendar events'], ['maps-places', 'Saved places'],
  ['fit-daily', 'Daily activity'], ['fit-sleep', 'Sleep summaries'],
  ['notion-journal', 'Journal entries'], ['notion-stats', 'Journal summaries'],
  ['habitica-user', 'Habitica profile'], ['habitica-habits', 'Habits'],
  ['habitica-dailies', 'Daily tasks'], ['habitica-todos', 'To-do tasks'],
  ['toggl-recent', 'Recent time records'], ['toggl-summary', 'Time summaries'],
  ['moonreader-books', 'Saved reading records'], ['youtube-recent', 'Recent viewing records'],
  ['youtube-stats', 'Viewing summaries'],
] as const

type Fields = Record<string, unknown>
type ArchiveEntry = {
  datasetId: string
  version: string | null
  source: string | null
  capturedAt: string | null
  updatedAt: string | null
  plaintextBytes: number | null
  ciphertextBytes: number | null
  data: Fields | Fields[]
}
type Archive = { entries: ArchiveEntry[]; origin: 'local' | 'authorized'; fileBytes: number | null }
type Status = 'idle' | 'loading' | 'ready' | 'signed-out' | 'forbidden' | 'missing' | 'error'
const control = 'min-h-11 rounded-md border bg-background px-3 text-sm'
const object = (value: unknown): value is Fields => typeof value === 'object' && value !== null && !Array.isArray(value)
const identifier = (value: unknown): value is string => typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(value)
const metric = (value: unknown): number | null => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null
const date = (value: unknown): string | null => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(value) && Number.isFinite(Date.parse(value)) ? value : null
const bytes = (value: number | null) => value === null ? 'Not provided' : `${value.toLocaleString()} bytes`
const entryKey = (entry: ArchiveEntry) => `${entry.datasetId}/${entry.version ?? ''}`

/** Bound parsed structure as well as file bytes; never interpret imported HTML or URLs. */
function validateTree(value: unknown, depth = 0, budget = { nodes: 0 }): void {
  if (++budget.nodes > 30000 || depth > 12) throw new Error('JSON exceeds the 30,000-value or 12-level nesting limit.')
  if (typeof value === 'number' && !Number.isFinite(value)) throw new Error('JSON contains a non-finite number.')
  if (Array.isArray(value)) {
    if (value.length > MAX_ROWS) throw new Error(`An array exceeds ${MAX_ROWS.toLocaleString()} items.`)
    for (const item of value) validateTree(item, depth + 1, budget)
  } else if (object(value)) {
    const keys = Object.keys(value)
    if (keys.length > 128) throw new Error('An object exceeds 128 fields.')
    for (const key of keys) {
      if (key.length > 128 || ['__proto__', 'constructor', 'prototype'].includes(key)) throw new Error('JSON contains an unsupported field name.')
      validateTree(value[key], depth + 1, budget)
    }
  }
}

function payload(value: unknown): Fields | Fields[] {
  if (object(value)) return value
  if (Array.isArray(value) && value.every(object)) return value
  throw new Error('Each data value must be an object or an array of objects.')
}

function parseArchive(value: unknown): ArchiveEntry[] {
  validateTree(value)
  if (!object(value) || value.format !== 'oriz-archive-review/v1' || !Array.isArray(value.datasets) || value.datasets.length < 1 || value.datasets.length > 100) {
    throw new Error('Use format oriz-archive-review/v1 with 1–100 datasets.')
  }
  const seen = new Set<string>()
  return value.datasets.map((item, index) => {
    if (!object(item) || !identifier(item.datasetId) || !identifier(item.version)) throw new Error(`Dataset ${index + 1} needs valid datasetId and version identifiers.`)
    for (const name of ['plaintextBytes', 'ciphertextBytes'] as const) {
      if (item[name] !== undefined && item[name] !== null && metric(item[name]) === null) throw new Error(`Dataset ${index + 1}: ${name} must be a nonnegative safe integer or null.`)
    }
    if (item.source !== undefined && item.source !== null && (typeof item.source !== 'string' || item.source.trim().length === 0 || item.source.length > 200)) throw new Error(`Dataset ${index + 1}: source must be a nonempty string of at most 200 characters.`)
    if (item.capturedAt !== undefined && item.capturedAt !== null && date(item.capturedAt) === null) throw new Error(`Dataset ${index + 1}: capturedAt must be an ISO timestamp with timezone or null.`)
    const entry: ArchiveEntry = {
      datasetId: item.datasetId, version: item.version,
      source: typeof item.source === 'string' ? item.source : null,
      capturedAt: date(item.capturedAt), updatedAt: null,
      plaintextBytes: metric(item.plaintextBytes), ciphertextBytes: metric(item.ciphertextBytes),
      data: payload(item.data),
    }
    const key = entryKey(entry)
    if (seen.has(key)) throw new Error(`Dataset ${index + 1} duplicates a dataset/version pair.`)
    seen.add(key)
    return entry
  })
}

function fieldNames(entry: ArchiveEntry): string[] {
  const rows = Array.isArray(entry.data) ? entry.data : [entry.data]
  return [...new Set(rows.flatMap((row) => Object.keys(row)))].sort()
}

function total(entries: ArchiveEntry[], field: 'plaintextBytes' | 'ciphertextBytes') {
  let sum = 0
  let count = 0
  for (const entry of entries) {
    const value = entry[field]
    if (value !== null) { sum += value; count++ }
  }
  return { value: count && Number.isSafeInteger(sum) ? sum : null, count }
}

export default function PrivateArchiveDashboard() {
  const [dataset, setDataset] = useState<string>(DATASETS[0][0])
  const [enabled, setEnabled] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [archive, setArchive] = useState<Archive | null>(null)
  const [selection, setSelection] = useState<Record<string, string[]>>({})
  const [preview, setPreview] = useState<string | null>(null)
  const [acknowledged, setAcknowledged] = useState(false)
  const generation = useRef(0)
  const activeRead = useRef<AbortController | null>(null)
  const fileInput = useRef<HTMLInputElement | null>(null)

  function resetReview() {
    setSelection({})
    setPreview(null)
    setAcknowledged(false)
    setNotice('')
  }

  useEffect(() => {
    if (!enabled) return
    const unsubscribe = subscribeAuth((user) => {
      const current = ++generation.current
      activeRead.current?.abort()
      activeRead.current = null
      setArchive(null)
      resetReview()
      setError('')
      setStatus(user ? 'loading' : 'signed-out')
      if (!user) return
      const controller = new AbortController()
      activeRead.current = controller
      void (async () => {
        try {
          const result = await getPrivateArtifact<unknown>(dataset, controller.signal)
          if (current !== generation.current) return
          if (result.status !== 200 || !result.data) {
            setStatus(result.status === 401 ? 'signed-out' : result.status === 403 ? 'forbidden' : result.status === 404 ? 'missing' : 'error')
            return
          }
          validateTree(result.data)
          if (!object(result.data) || date(result.data.updatedAt) === null) throw new Error('This dataset does not have a supported saved-snapshot structure.')
          const entry: ArchiveEntry = {
            datasetId: dataset, version: null, source: null, capturedAt: null,
            updatedAt: date(result.data.updatedAt), plaintextBytes: null, ciphertextBytes: null,
            data: payload(result.data.data),
          }
          setArchive({ entries: [entry], origin: 'authorized', fileBytes: null })
          setStatus('ready')
        } catch {
          if (current !== generation.current) return
          setStatus('error')
          setError('The saved snapshot could not be read in the supported object/object-array format. No cached copy is shown.')
        }
      })()
    })
    return () => {
      ++generation.current
      activeRead.current?.abort()
      activeRead.current = null
      unsubscribe()
    }
  }, [enabled, dataset, attempt])

  useEffect(() => () => { ++generation.current }, [])

  async function importFile(file: File) {
    // Disable the authenticated subscription before starting a local read. The next
    // effect cleanup invalidates its own generation, not this local FileReader.
    setEnabled(false)
    activeRead.current?.abort()
    ++generation.current
    setError('')
    setNotice('')
    if (file.size === 0 || file.size > MAX_BYTES) {
      setError('Choose a nonempty UTF-8 JSON file no larger than 1 MiB. The current archive has not changed.')
      return
    }
    const reader = new FileReader()
    reader.onerror = () => setError('The local file could not be read. The current archive has not changed.')
    reader.onload = () => {
      try {
        if (!(reader.result instanceof ArrayBuffer)) throw new Error('The local file could not be read.')
        const text = new TextDecoder('utf-8', { fatal: true }).decode(reader.result)
        const entries = parseArchive(JSON.parse(text))
        setArchive({ entries, origin: 'local', fileBytes: file.size })
        resetReview()
        setStatus('ready')
        setNotice('Local file imported into this page’s memory. Nothing was uploaded.')
      } catch (failure) {
        setError(failure instanceof Error && !(failure instanceof SyntaxError) && !(failure instanceof TypeError) ? failure.message : 'The file must contain valid UTF-8 JSON in the documented archive format.')
      }
    }
    reader.readAsArrayBuffer(file)
  }

  const entries = archive?.entries ?? []
  const plaintext = total(entries, 'plaintextBytes')
  const ciphertext = total(entries, 'ciphertextBytes')
  const sourced = entries.filter((entry) => entry.source !== null)
  const captured = entries.filter((entry) => entry.capturedAt !== null)
  const sources = new Set(sourced.map((entry) => entry.source))
  const selectedCount = Object.values(selection).filter((fields) => fields.length > 0).length

  function buildPreview() {
    if (!archive || archive.origin !== 'local' || selectedCount === 0) return
    const datasets = archive.entries.flatMap((entry) => {
      const fields = selection[entryKey(entry)]
      if (!fields?.length) return []
      const project = (row: Fields) => Object.fromEntries(fields.filter((field) => Object.hasOwn(row, field)).map((field) => [field, row[field]]))
      return [{ datasetId: entry.datasetId, version: entry.version, selectedFields: fields,
        data: Array.isArray(entry.data) ? entry.data.map(project) : project(entry.data) }]
    })
    setPreview(JSON.stringify({ format: 'oriz-publication-review/v1', purpose: 'Local owner review only; not a publication or access grant', datasets }, null, 2))
    setAcknowledged(false)
    setNotice('Review preview created locally. No publication or grant was changed.')
  }

  function downloadPreview() {
    if (!preview || !acknowledged) return
    const url = URL.createObjectURL(new Blob([preview], { type: 'application/json' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'archive-owner-review.json'
    anchor.click()
    // Leave the URL alive long enough for the download navigation to consume it.
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice('Download requested. The exported plaintext is outside this page’s control.')
  }

  return <div className="grid min-w-0 gap-6">
    <section className="grid gap-3 rounded-lg border p-4" aria-labelledby="archive-input-heading">
      <h2 id="archive-input-heading" className="text-xl font-semibold">Open records</h2>
      <p className="text-sm text-muted-foreground">Choose one authorized saved dataset, or explicitly import a local archive manifest. Nothing is loaded until you act. Local imports do not require sign-in and never upload a file.</p>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <label className="grid gap-2 text-sm">Authorized dataset<select className={control} value={dataset} onChange={(event) => {
          ++generation.current
          activeRead.current?.abort()
          setEnabled(false)
          setArchive(null)
          resetReview()
          setStatus('idle')
          setError('')
          setDataset(event.target.value)
        }}>{DATASETS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
        <button type="button" className={`${control} self-end disabled:opacity-50`} disabled={!authConfigured || status === 'loading'} onClick={() => {
          setEnabled(true)
          setAttempt((value) => value + 1)
        }}>Load authorized snapshot</button>
      </div>
      {!authConfigured && <p className="text-sm text-muted-foreground">Google sign-in is not configured. Authorized snapshots are unavailable; local import still works.</p>}
      <label className="grid gap-2 text-sm">Import local archive JSON (maximum 1 MiB)<input ref={fileInput} className={`${control} max-w-full py-2`} type="file" accept="application/json,.json" onChange={(event) => {
        const file = event.target.files?.[0]
        if (file) void importFile(file)
        event.target.value = ''
      }} /></label>
      <details className="text-sm">
        <summary className="cursor-pointer py-2 font-medium">Supported import contract and limits</summary>
        <div className="grid gap-2 py-2 text-muted-foreground">
          <p>The root must have <code>format: "oriz-archive-review/v1"</code> and a <code>datasets</code> array (1–100 entries). Each entry requires <code>datasetId</code>, <code>version</code>, and <code>data</code> (an object or array of objects). Identifiers use 1–128 letters, digits, underscores or hyphens, starting with a letter or digit. Each dataset/version pair must be unique.</p>
          <p>Optional fields: <code>source</code> (nonempty text, maximum 200 characters), <code>capturedAt</code> (ISO timestamp with timezone), <code>plaintextBytes</code> and <code>ciphertextBytes</code> (nonnegative safe integers). Null or omitted metadata means unknown, not zero. Byte metrics describe that specific version; provide measured values only. Unknown metadata is not inferred from the file size.</p>
          <p>UTF-8 JSON only; maximum 2,000 items in any array, 128 fields per object, 128 characters per field name, 12 nesting levels and 30,000 values total. Prototype-related field names are rejected. Import only records you are authorized to review. A manifest’s version and measurements are supplied by its author, not verified against a live grant.</p>
        </div>
      </details>
      <div aria-live="polite" className="text-sm">
        {status === 'loading' && <p>Checking access and decrypting the saved version…</p>}
        {status === 'signed-out' && <p><a className="underline" href="/account/">Sign in with Google</a>, then load the snapshot. Signing in does not grant dataset access.</p>}
        {status === 'forbidden' && <p>This account is not authorized for this dataset version.</p>}
        {status === 'missing' && <p>No accessible saved version was found. Missing does not mean an empty history.</p>}
        {status === 'error' && !error && <p>The dataset could not be read. No cached records are shown; try loading it again.</p>}
        {notice && <p>{notice}</p>}
      </div>
      {error && <p role="alert" className="text-sm">{error}</p>}
    </section>

    {archive && <>
      <section className="grid gap-3 rounded-lg border p-4" aria-labelledby="coverage-heading">
        <h2 id="coverage-heading" className="text-xl font-semibold">Source and capture coverage</h2>
        <p className="text-sm text-muted-foreground">{archive.origin === 'local' ? 'Explicit local import' : 'Authorized saved snapshot'} · {entries.length.toLocaleString()} loaded dataset versions. This is coverage of the loaded input only, not all accounts, sources or history. No freshness threshold or expected capture schedule is assumed.</p>
        <dl className="grid gap-4 sm:grid-cols-3">
          <div><dt className="text-sm text-muted-foreground">Named sources</dt><dd className="font-semibold tabular-nums">{sources.size.toLocaleString()}</dd><dd className="text-sm">{sourced.length} of {entries.length} versions identify a source</dd></div>
          <div><dt className="text-sm text-muted-foreground">Capture timestamps</dt><dd className="font-semibold tabular-nums">{captured.length} of {entries.length}</dd><dd className="text-sm">{entries.length - captured.length} not provided</dd></div>
          <div><dt className="text-sm text-muted-foreground">Imported file size</dt><dd className="font-semibold tabular-nums">{bytes(archive.fileBytes)}</dd><dd className="text-sm">Whole input file, not stored dataset size</dd></div>
        </dl>
        <div role="region" aria-label="Dataset coverage table" tabIndex={0} className="overflow-x-auto">
          <table className="w-full text-left text-sm"><caption className="sr-only">Loaded dataset versions and supplied metadata</caption><thead><tr><th className="p-2">Dataset / version</th><th className="p-2">Source</th><th className="p-2">Captured</th><th className="p-2">Data shape</th><th className="p-2">Plaintext bytes</th><th className="p-2">Ciphertext bytes</th></tr></thead><tbody>
            {entries.map((entry) => <tr key={entryKey(entry)} className="border-t"><th scope="row" className="break-all p-2 font-medium">{entry.datasetId}<br /><span className="font-normal">{entry.version ?? 'Version not exposed by reader'}</span>{entry.updatedAt && <span className="block font-normal">Snapshot updated: {entry.updatedAt}</span>}</th><td className="p-2">{entry.source ?? 'Not provided'}</td><td className="p-2">{entry.capturedAt ?? 'Not provided'}</td><td className="p-2 tabular-nums">{Array.isArray(entry.data) ? `${entry.data.length.toLocaleString()} array rows` : `${Object.keys(entry.data).length.toLocaleString()} object fields`}</td><td className="p-2 tabular-nums">{bytes(entry.plaintextBytes)}</td><td className="p-2 tabular-nums">{bytes(entry.ciphertextBytes)}</td></tr>)}
          </tbody></table>
        </div>
      </section>
      <section className="grid gap-3 rounded-lg border p-4" aria-labelledby="storage-heading">
        <h2 id="storage-heading" className="text-xl font-semibold">Storage measurements</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt className="text-sm text-muted-foreground">Supplied plaintext-byte subtotal</dt><dd className="font-semibold tabular-nums">{bytes(plaintext.value)}</dd><dd className="text-sm">Measured for {plaintext.count} of {entries.length} versions</dd></div>
          <div><dt className="text-sm text-muted-foreground">Supplied ciphertext-byte subtotal</dt><dd className="font-semibold tabular-nums">{bytes(ciphertext.value)}</dd><dd className="text-sm">Measured for {ciphertext.count} of {entries.length} versions</dd></div>
        </dl>
        <p className="text-sm text-muted-foreground">Subtotals include only supplied measurements; missing versions are excluded, never counted as zero. These are not estimates of disk, cloud, billable storage or memory use. Overlapping versions may contain duplicate records. No deduplication or compression ratio is inferred.</p>
      </section>
      <section className="grid gap-3 rounded-lg border p-4" aria-labelledby="analysis-heading">
        <h2 id="analysis-heading" className="text-xl font-semibold">Field presence analysis</h2>
        <p className="text-sm text-muted-foreground">Counts below inspect actual top-level fields. Missing, explicit null, and numeric zero are separate. This is structural analysis, not an interpretation of health, finance, sentiment or productivity.</p>
        {entries.map((entry) => <details key={entryKey(entry)}>
          <summary className="cursor-pointer break-all py-2 font-medium">{entry.datasetId} · {entry.version ?? 'authorized snapshot'}</summary>
          <div role="region" aria-label={`Field presence for ${entry.datasetId}`} tabIndex={0} className="max-h-80 overflow-auto">
            <table className="w-full text-left text-sm"><caption className="sr-only">Field counts across {Array.isArray(entry.data) ? entry.data.length : 1} objects</caption><thead><tr><th className="p-2">Field</th><th className="p-2">Present</th><th className="p-2">Missing</th><th className="p-2">Null</th><th className="p-2">Numeric zero</th></tr></thead><tbody>{fieldNames(entry).map((field) => {
              const rows = Array.isArray(entry.data) ? entry.data : [entry.data]
              let present = 0, nulls = 0, zeros = 0
              for (const row of rows) {
                if (Object.hasOwn(row, field)) { present++; if (row[field] === null) nulls++; if (row[field] === 0) zeros++ }
              }
              return <tr key={field} className="border-t tabular-nums"><th scope="row" className="break-all p-2 font-medium">{field}</th><td className="p-2">{present}</td><td className="p-2">{rows.length - present}</td><td className="p-2">{nulls}</td><td className="p-2">{zeros}</td></tr>
            })}</tbody></table>
            {fieldNames(entry).length === 0 && <p className="py-2 text-sm">No fields in the supplied data. This describes this payload only.</p>}
          </div>
        </details>)}
      </section>
      <section className="grid gap-3 rounded-lg border p-4" aria-labelledby="review-heading">
        <h2 id="review-heading" className="text-xl font-semibold">Publication review — local only</h2>
        <p className="text-sm text-muted-foreground">Select individual versions and top-level fields to create an owner-review export. Nothing is selected by default. Selecting a field includes its entire nested value and that field from every row; absent fields remain absent. Review all nested content for personal or corporate data before sharing.</p>
        {archive.origin === 'authorized' ? <p className="text-sm">The existing private-artifact reader does not expose the immutable grant version or storage measurements. This view will not invent them. To prepare a version-specific review, import an explicit manifest with versions from your authorized archive.</p> : <>
          {entries.map((entry) => {
            const key = entryKey(entry)
            const chosen = selection[key]
            return <fieldset key={key} className="grid gap-2 rounded-md border p-3"><legend className="break-all px-1 text-sm font-medium">{entry.datasetId} / {entry.version}</legend>
              <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={chosen !== undefined} onChange={(event) => {
                setSelection((old) => { const next = { ...old }; if (event.target.checked) next[key] = []; else delete next[key]; return next })
                setPreview(null); setAcknowledged(false); setNotice('')
              }} />Include this version in review</label>
              {chosen !== undefined && <div className="grid gap-1 sm:grid-cols-2">{fieldNames(entry).map((field) => <label key={field} className="flex min-h-11 items-center gap-2 break-all text-sm"><input type="checkbox" checked={chosen.includes(field)} onChange={(event) => {
                const checked = event.target.checked
                setSelection((old) => ({ ...old, [key]: checked ? [...(old[key] ?? []), field] : (old[key] ?? []).filter((item) => item !== field) }))
                setPreview(null); setAcknowledged(false); setNotice('')
              }} />{field}</label>)}{fieldNames(entry).length === 0 && <p className="text-sm">No fields available for export.</p>}</div>}
            </fieldset>
          })}
          <button type="button" className={`${control} justify-self-start disabled:opacity-50`} disabled={selectedCount === 0} onClick={buildPreview}>Create local review preview</button>
          <p className="text-sm text-muted-foreground">{selectedCount} versions have selected fields. The export includes only their dataset/version identifiers, selected field names and selected data; source, capture and byte metadata are not implicitly included.</p>
        </>}
        {preview && <>
          <pre tabIndex={0} aria-label="Exact owner-review export JSON" className="max-h-96 overflow-auto rounded-md bg-muted p-3 text-xs">{preview}</pre>
          <label className="flex min-h-11 items-start gap-2 py-2 text-sm"><input className="mt-1" type="checkbox" checked={acknowledged} onChange={(event) => setAcknowledged(event.target.checked)} />I reviewed every selected field, including nested values. I understand this download is plaintext, not publication, and can be retained by anyone I share it with.</label>
          <button type="button" className={`${control} justify-self-start disabled:opacity-50`} disabled={!acknowledged} onClick={downloadPreview}>Download owner-review JSON</button>
        </>}
      </section>
      <button type="button" className={`${control} justify-self-start`} onClick={() => {
        ++generation.current
        activeRead.current?.abort()
        setEnabled(false)
        setArchive(null)
        resetReview()
        setStatus('idle')
        setError('')
        if (fileInput.current) fileInput.current.value = ''
      }}>Clear records from this view</button>
    </>}
    <aside className="grid gap-2 rounded-lg border p-4 text-sm" aria-label="Retention and access limitations">
      <h2 className="font-semibold">Retention and keys</h2>
      <p>Decrypted snapshots and local imports are held in this page’s memory only. This component writes neither browser storage nor server records. Clear the view or close the page when finished; JavaScript cannot promise secure erasure from device memory.</p>
      <p>Revoking a grant or rotating a key stops future authorized reads; it cannot recall keys, plaintext, screenshots or exports already obtained. Downloads remain on your device until you remove them. This page does not publish datasets, grant access, delete stored artifacts or change retention policies.</p>
    </aside>
  </div>
}
