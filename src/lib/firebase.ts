import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

/**
 * Firebase client SDK lazy-singleton.
 *
 * Build үед NEXT_PUBLIC_FIREBASE_* env vars байхгүй бол энд алдаа гаргахгүй,
 * харин runtime-д браузер дээр анх хандах үед initialize хийнэ. Энэ нь
 * client component-уудыг prerender хийх үе дээр Firebase config-ийг
 * шаардахгүй болгож өгнө.
 */
let _app: FirebaseApp | null = null
let _auth: Auth | null = null
let _db: Firestore | null = null

function getApp(): FirebaseApp {
  if (_app) return _app
  if (getApps().length > 0) {
    _app = getApps()[0]!
    return _app
  }
  _app = initializeApp({
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  })
  return _app
}

export function getFirebaseAuth(): Auth {
  if (!_auth) _auth = getAuth(getApp())
  return _auth
}

export function getDb(): Firestore {
  if (!_db) _db = getFirestore(getApp())
  return _db
}

// Backward-compatible exports — getter property-ууд хэлбэрээр.
// Эдгээрт хандсан үед л Firebase initialize хийгдэнэ.
export const auth = new Proxy({} as Auth, {
  get(_t, prop) {
    const a = getFirebaseAuth()
    const value = a[prop as keyof Auth]
    return typeof value === 'function' ? (value as Function).bind(a) : value
  },
})

export const db = new Proxy({} as Firestore, {
  get(_t, prop) {
    const d = getDb()
    const value = d[prop as keyof Firestore]
    return typeof value === 'function' ? (value as Function).bind(d) : value
  },
})
