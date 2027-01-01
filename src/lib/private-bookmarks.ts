import { getPrivateSession, privateFailure } from './private-artifact'
import type { PrivateResult } from './private-artifact'

export function validBookmarkPins(value: unknown): value is string[] {
  return Array.isArray(value) && value.length <= 100 && value.every((pin) =>
    typeof pin === 'string' && /^\/(?:[A-Za-z0-9_-][A-Za-z0-9_/-]{0,498})?$/.test(pin))
}

export async function getPrivateBookmarks(): Promise<PrivateResult<{ pins: string[] }>> {
  try {
    const session = await getPrivateSession()
    if (!session.data) return { status: session.status, data: null }
    const { auth, uid, db, sdk } = session.data
    const user = auth.currentUser
    const snapshot = await sdk.getDocFromServer(sdk.doc(db, 'users', uid, 'settings', 'bookmarks'))
    if (auth.currentUser !== user) return { status: 401, data: null }
    if (!snapshot.exists()) return { status: 200, data: { pins: [] } }
    const data = snapshot.data()
    if (!validBookmarkPins(data.pins) || !(data.updatedAt instanceof sdk.Timestamp) ||
        Object.keys(data).some((key) => key !== 'pins' && key !== 'updatedAt')) return { status: 0, data: null }
    return { status: 200, data: { pins: data.pins } }
  } catch (error) {
    return privateFailure(error)
  }
}

export async function savePrivateBookmarks(pins: string[], expectedUid: string): Promise<boolean> {
  if (!expectedUid || !validBookmarkPins(pins)) return false
  // Snapshot the user's requested write before waiting on authentication/network.
  const next = [...pins]
  try {
    const session = await getPrivateSession()
    if (!session.data) return false
    const { auth, uid, db, sdk } = session.data
    const user = auth.currentUser
    // The caller captures its identity before asynchronous session initialization.
    // Never apply that account's requested pins to a replacement session.
    if (!user || user.uid !== expectedUid || uid !== expectedUid) return false
    await sdk.setDoc(sdk.doc(db, 'users', expectedUid, 'settings', 'bookmarks'), {
      pins: next, updatedAt: sdk.serverTimestamp(),
    })
    return auth.currentUser === user
  } catch {
    return false
  }
}
