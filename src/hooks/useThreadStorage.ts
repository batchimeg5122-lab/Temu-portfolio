'use client'

import { useState, useEffect, useCallback } from 'react'

/**
 * Зочин (хэрэглэгч) сайт дээр мессеж илгээх үед түүний thread-ийн ID
 * болон accessToken-ийг browser localStorage-д хадгална. Ингэснээр
 * тэр хүн дараа дахин нэвтрэн орохгүй, харин зүгээр линкээр өөрийн
 * thread-ээ нээж хариуг үзэх боломжтой болно.
 */
const STORAGE_KEY = 'pf_threads_v1'

export interface SavedThread {
  threadId: string
  accessToken: string
  subject: string
  guestEmail: string
  createdAt: string
}

function read(): SavedThread[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as SavedThread[]) : []
  } catch {
    return []
  }
}

function write(threads: SavedThread[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads))
  } catch {
    // storage дүүрсэн / disabled — алгасна.
  }
}

export function useThreadStorage() {
  const [threads, setThreads] = useState<SavedThread[]>([])

  useEffect(() => {
    setThreads(read())
  }, [])

  const addThread = useCallback((t: SavedThread) => {
    setThreads((prev) => {
      // duplicate-аас сэргийлнэ
      const filtered = prev.filter((p) => p.threadId !== t.threadId)
      const next = [t, ...filtered].slice(0, 20) // 20 хүртэлх thread санана
      write(next)
      return next
    })
  }, [])

  const removeThread = useCallback((threadId: string) => {
    setThreads((prev) => {
      const next = prev.filter((p) => p.threadId !== threadId)
      write(next)
      return next
    })
  }, [])

  const getThread = useCallback(
    (threadId: string): SavedThread | undefined => threads.find((t) => t.threadId === threadId),
    [threads],
  )

  return { threads, addThread, removeThread, getThread }
}
