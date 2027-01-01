import {
  AuthError,
  firebaseConfigFromEnv,
  initAuth,
  onUserChanged,
  getFirebaseAuth,
  signOut as firebaseSignOut,
  type AuthUser,
} from '@chirag127/oriz-auth'

export type { AuthUser } from '@chirag127/oriz-auth'

const config = firebaseConfigFromEnv({
  PUBLIC_FIREBASE_API_KEY: import.meta.env.PUBLIC_FIREBASE_API_KEY,
  PUBLIC_FIREBASE_AUTH_DOMAIN: import.meta.env.PUBLIC_FIREBASE_AUTH_DOMAIN,
  PUBLIC_FIREBASE_PROJECT_ID: import.meta.env.PUBLIC_FIREBASE_PROJECT_ID,
  PUBLIC_FIREBASE_APP_ID: import.meta.env.PUBLIC_FIREBASE_APP_ID,
  PUBLIC_FIREBASE_STORAGE_BUCKET: import.meta.env.PUBLIC_FIREBASE_STORAGE_BUCKET,
  PUBLIC_FIREBASE_MESSAGING_SENDER_ID: import.meta.env.PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
})

export const authConfigured: boolean = config !== null

// Storing config does not load Firebase; only an explicit auth operation does.
if (config) initAuth(config)

const listeners = new Set<(user: AuthUser | null) => void>()
let signingOut = false

/** Subscribe when an auth UI needs state; importing this module does not load the SDK. */
export function subscribeAuth(callback: (user: AuthUser | null) => void): () => void {
  if (!authConfigured) {
    callback(null)
    return () => {}
  }

  listeners.add(callback)
  const unsubscribe = onUserChanged((user) => callback(signingOut ? null : user))
  return () => {
    listeners.delete(callback)
    unsubscribe()
  }
}

export async function signIn(): Promise<AuthUser | null> {
  if (!authConfigured) throw new AuthError('auth/not-initialized')
  // The package helper redirects on blocked popups even with redirect:false.
  // Use the same shared Auth instance, but never start a cross-domain redirect.
  const [auth, { GoogleAuthProvider, signInWithPopup }] = await Promise.all([
    getFirebaseAuth(),
    import('firebase/auth'),
  ])
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  const { user } = await signInWithPopup(auth, provider)
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    emailVerified: user.emailVerified,
    providerIds: user.providerData.map((item) => item.providerId),
  }
}

export async function signOut(): Promise<void> {
  if (!authConfigured) return
  signingOut = true
  for (const listener of listeners) listener(null)
  try {
    await firebaseSignOut()
  } finally {
    signingOut = false
  }
}
