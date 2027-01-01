import { decryptPrivateEnvelope, MAX_ENVELOPE_BYTES } from './private-envelope.mjs'
import type { Auth } from 'firebase/auth'
import type { Firestore } from 'firebase/firestore'
import type * as FirestoreSDK from 'firebase/firestore'

export interface PrivateResult<T> {
  status: 200 | 401 | 403 | 404 | 0
  data: T | null
}

interface PrivateSession {
  auth: Auth
  uid: string
  db: Firestore
  sdk: typeof FirestoreSDK
}

export function privateFailure(error: unknown): PrivateResult<never> {
  const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : ''
  return { status: code === 'permission-denied' ? 403 : code === 'unauthenticated' ? 401 : 0, data: null }
}

/** Shared lazy Auth app; never enable persistent Firestore caching.
 * Dynamic imports keep Firebase out of the public page's initial JavaScript.
 */
export async function getPrivateSession(): Promise<PrivateResult<PrivateSession>> {
  const { authConfigured } = await import('./auth-client')
  if (!authConfigured) return { status: 401, data: null }
  const { getFirebaseAuth } = await import('@chirag127/oriz-auth')
  const auth = await getFirebaseAuth()
  await auth.authStateReady()
  const user = auth.currentUser
  if (!user) return { status: 401, data: null }
  if (!user.emailVerified) return { status: 403, data: null }
  const sdk = await import('firebase/firestore')
  // The SDK defaults to memory-only cache; all reads below explicitly bypass it.
  const db = sdk.getFirestore(auth.app)
  const member = await sdk.getDocFromServer(sdk.doc(db, 'members', user.uid))
  if (auth.currentUser !== user) return { status: 401, data: null }
  if (!member.exists()) return { status: 404, data: null }
  if (member.data().enabled !== true) return { status: 403, data: null }
  return { status: 200, data: { auth, uid: user.uid, db, sdk } }
}

/** Membership conveys no dataset grant and reads no recipient keys. */
export async function getPrivateMembership(): Promise<PrivateResult<{ enabled: true }>> {
  try {
    const result = await getPrivateSession()
    return { status: result.status, data: result.data ? { enabled: true } : null }
  } catch (error) {
    return privateFailure(error)
  }
}

/** Fixed same-origin ciphertext namespace; bound bytes and the entire fetch/stream lifetime. */
export async function fetchPrivateEnvelope(artifactPath: string, signal?: AbortSignal): Promise<PrivateResult<unknown>> {
  if (!/^\/private-artifacts\/[A-Za-z0-9_-]{1,128}\.json$/.test(artifactPath)) return { status: 0, data: null }
  signal?.throwIfAborted()
  const controller = new AbortController()
  const abort = () => controller.abort(signal?.reason)
  signal?.addEventListener('abort', abort, { once: true })
  const timeout = setTimeout(() => controller.abort(new DOMException('Private artifact request timed out', 'TimeoutError')), 15_000)
  const { promise: aborted, reject } = Promise.withResolvers<never>()
  const rejectAbort = () => reject(controller.signal.reason)
  controller.signal.addEventListener('abort', rejectAbort, { once: true })
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined
  let complete = false
  try {
    const response = await Promise.race([fetch(artifactPath, {
      credentials: 'omit', cache: 'no-store', redirect: 'error', headers: { accept: 'application/json' },
      signal: controller.signal,
    }), aborted])
    if (response.status !== 200) {
      void response.body?.cancel().catch(() => {})
      return { status: response.status === 404 ? 404 : 0, data: null }
    }
    const length = response.headers.get('content-length')
    if (!/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type') ?? '') ||
        (length !== null && (!/^\d+$/.test(length) || Number(length) > MAX_ENVELOPE_BYTES))) {
      void response.body?.cancel().catch(() => {})
      return { status: 0, data: null }
    }
    if (!response.body) return { status: 0, data: null }
    reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8', { fatal: true })
    let bytes = 0
    let text = ''
    while (true) {
      const chunk = await Promise.race([reader.read(), aborted])
      controller.signal.throwIfAborted()
      if (chunk.done) break
      bytes += chunk.value.byteLength
      if (bytes > MAX_ENVELOPE_BYTES) return { status: 0, data: null }
      text += decoder.decode(chunk.value, { stream: true })
    }
    text += decoder.decode()
    const data: unknown = JSON.parse(text)
    complete = true
    return { status: 200, data }
  } finally {
    clearTimeout(timeout)
    signal?.removeEventListener('abort', abort)
    controller.signal.removeEventListener('abort', rejectAbort)
    // Cancellation must not wait for an unresponsive stream's underlying source.
    if (reader && !complete) void reader.cancel().catch(() => {})
    reader?.releaseLock()
  }
}

export async function getPrivateArtifact<T>(datasetId: string, signal?: AbortSignal): Promise<PrivateResult<T>> {
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(datasetId)) return { status: 0, data: null }
  try {
    signal?.throwIfAborted()
    const session = await getPrivateSession()
    signal?.throwIfAborted()
    if (!session.data) return { status: session.status, data: null }
    const { auth, uid, db, sdk } = session.data
    const user = auth.currentUser
    const grant = await sdk.getDocFromServer(sdk.doc(db, 'access', uid, 'datasets', datasetId))
    signal?.throwIfAborted()
    if (auth.currentUser !== user) return { status: 401, data: null }
    if (!grant.exists()) return { status: 404, data: null }
    const { version, artifactPath } = grant.data()
    if (typeof version !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(version) ||
        typeof artifactPath !== 'string') return { status: 0, data: null }
    const recipient = await sdk.getDocFromServer(sdk.doc(db, 'keys', datasetId, 'versions', version, 'recipients', uid))
    signal?.throwIfAborted()
    if (auth.currentUser !== user) return { status: 401, data: null }
    if (!recipient.exists()) return { status: 404, data: null }
    const key = recipient.data().key
    if (typeof key !== 'string') return { status: 0, data: null }
    const envelope = await fetchPrivateEnvelope(artifactPath, signal)
    signal?.throwIfAborted()
    if (auth.currentUser !== user) return { status: 401, data: null }
    if (!envelope.data) return { status: envelope.status, data: null }
    const plaintext = await decryptPrivateEnvelope(envelope.data, key, { datasetId, version })
    try {
      signal?.throwIfAborted()
      if (auth.currentUser !== user) return { status: 401, data: null }
      return { status: 200, data: JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(plaintext)) as T }
    } finally {
      plaintext.fill(0)
    }
  } catch (error) {
    return privateFailure(error)
  }
}
