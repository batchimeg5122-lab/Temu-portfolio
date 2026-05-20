'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import type { ApiResponse } from '@/types'

/**
 * Энгийн public GET endpoint-оос мэдээлэл татах hook.
 * Auth шаардлагатай үед `useAuthedApi` ашиглана.
 */
export function useApi<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    if (!url) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(url)
      const json = (await res.json()) as ApiResponse<T>
      if (json.success && json.data !== undefined) {
        setData(json.data)
      } else {
        setError(json.error ?? 'Request failed')
      }
    } catch {
      setError('Network error')
    } finally {
      setLoading(false)
    }
  }, [url])

  useEffect(() => {
    refetch()
  }, [refetch])

  return { data, loading, error, refetch, setData }
}

/**
 * Generic fetch wrapper for actions inside event handlers.
 * Ямар ч component-ээс дуудаж болно.
 */
export async function apiFetch<T>(
  url: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    })
    return (await res.json()) as ApiResponse<T>
  } catch (e: unknown) {
    return { success: false, error: e instanceof Error ? e.message : 'Network error' }
  }
}

/**
 * Debounce утга — input-д тулгуурласан хайлт зэрэгт хэрэглэнэ.
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)
  const timer = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setDebounced(value), delay)
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [value, delay])

  return debounced
}
