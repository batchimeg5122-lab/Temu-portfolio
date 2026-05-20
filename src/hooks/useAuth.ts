'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth'
import { getFirebaseAuth } from '@/lib/firebase'

type SignInResult =
  | { success: true; user: User }
  | { success: false; error: string }

type SignOutResult = { success: true } | { success: false; error: string }

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Зөвхөн client дээр initialize хийнэ.
    const auth = getFirebaseAuth()
    return onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
      setLoading(false)
    })
  }, [])

  const signIn = useCallback(async (email: string, password: string): Promise<SignInResult> => {
    try {
      const auth = getFirebaseAuth()
      const cred = await signInWithEmailAndPassword(auth, email, password)
      return { success: true, user: cred.user }
    } catch (e: unknown) {
      const message =
        e instanceof Error
          ? e.message.replace('Firebase: ', '').replace(/\s*\(auth\/[^)]+\)\.?/, '')
          : 'Sign in failed'
      return { success: false, error: message }
    }
  }, [])

  const signOut = useCallback(async (): Promise<SignOutResult> => {
    try {
      const auth = getFirebaseAuth()
      await firebaseSignOut(auth)
      return { success: true }
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Sign out failed'
      return { success: false, error: message }
    }
  }, [])

  /**
   * Хамгийн сүүлийн ID token-ийг авч, Authorization header болгож буцаана.
   */
  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    if (!user) return {}
    const token = await user.getIdToken()
    return { Authorization: `Bearer ${token}` }
  }, [user])

  return { user, loading, signIn, signOut, getAuthHeaders }
}
