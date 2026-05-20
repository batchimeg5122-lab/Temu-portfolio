import * as admin from 'firebase-admin'

/**
 * Firebase Admin SDK singleton.
 * Build-ийн үед env vars байхгүй ч fail хийхээс сэргийлж, runtime-д
 * lazy initialize хийнэ (анх дуудагдах үед).
 */
function getAdminApp(): admin.app.App {
  if (admin.apps.length > 0 && admin.apps[0]) return admin.apps[0] as admin.app.App

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n')

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      'Firebase Admin credentials missing. Set FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, FIREBASE_ADMIN_PRIVATE_KEY in .env.local',
    )
  }

  return admin.initializeApp({
    credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
  })
}

// Lazy proxy — getter дуудагдах үед л app-ыг initialize хийнэ.
export const adminDb = new Proxy({} as admin.firestore.Firestore, {
  get(_target, prop) {
    const app = getAdminApp()
    const db = admin.firestore(app)
    const value = db[prop as keyof admin.firestore.Firestore]
    return typeof value === 'function' ? (value as Function).bind(db) : value
  },
})

export const adminAuth = new Proxy({} as admin.auth.Auth, {
  get(_target, prop) {
    const app = getAdminApp()
    const a = admin.auth(app)
    const value = a[prop as keyof admin.auth.Auth]
    return typeof value === 'function' ? (value as Function).bind(a) : value
  },
})

export default admin
