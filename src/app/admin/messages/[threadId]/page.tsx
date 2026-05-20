'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Star, Archive, Trash2, Mail, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/hooks/useAuth'
import { ThreadView } from '@/components/messages/ThreadView'
import { Avatar } from '@/components/ui/Avatar'
import { Spinner } from '@/components/ui/Spinner'
import { cn, formatShortDate } from '@/lib/utils'
import type { ConversationThread } from '@/types'

export default function AdminThreadDetailPage() {
  const router = useRouter()
  const params = useParams<{ threadId: string }>()
  const { getAuthHeaders } = useAuth()
  const [thread, setThread] = useState<ConversationThread | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<'star' | 'archive' | 'delete' | null>(null)

  const loadMeta = useCallback(async () => {
    try {
      const headers = await getAuthHeaders()
      // ThreadView өөрөө мессеж татах ч thread метаданныг side-panel-д
      // үзүүлэхийн тулд эндээс тусад нь авна.
      const res = await fetch(`/api/conversations/${params.threadId}`, { headers })
      const json = await res.json()
      if (json.success) {
        setThread(json.data.thread)
      } else {
        toast.error(json.error || 'Failed to load')
      }
    } finally {
      setLoading(false)
    }
  }, [params.threadId, getAuthHeaders])

  useEffect(() => {
    loadMeta()
  }, [loadMeta])

  async function patch(updates: Partial<ConversationThread>, label: typeof busy) {
    setBusy(label)
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`/api/conversations/${params.threadId}`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      const json = await res.json()
      if (json.success && thread) {
        setThread({ ...thread, ...updates })
      } else {
        toast.error(json.error)
      }
    } finally {
      setBusy(null)
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this conversation? This cannot be undone.')) return
    setBusy('delete')
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`/api/conversations/${params.threadId}`, {
        method: 'DELETE',
        headers,
      })
      const json = await res.json()
      if (json.success) {
        toast.success('Deleted')
        router.push('/admin/messages')
      } else {
        toast.error(json.error)
      }
    } finally {
      setBusy(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spinner size={24} className="text-brand-600" />
      </div>
    )
  }

  if (!thread) {
    return (
      <div className="max-w-4xl mx-auto card p-12 text-center">
        <p className="text-neutral-500">Conversation not found.</p>
        <Link href="/admin/messages" className="btn-secondary mt-4">
          <ArrowLeft size={14} /> Back
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Top bar */}
      <div className="flex items-center gap-3 mb-5">
        <Link href="/admin/messages" className="btn-icon" aria-label="Back">
          <ArrowLeft size={16} />
        </Link>
        <h1 className="display-3 truncate flex-1 min-w-0">{thread.subject}</h1>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => patch({ starred: !thread.starred }, 'star')}
            disabled={busy === 'star'}
            className={cn('btn-icon', thread.starred && 'bg-brand-50 text-brand-600 hover:bg-brand-100')}
            title={thread.starred ? 'Unstar' : 'Star'}
          >
            {busy === 'star' ? (
              <Spinner />
            ) : (
              <Star size={15} className={thread.starred ? 'fill-brand-500' : ''} />
            )}
          </button>
          <button
            onClick={() => patch({ archived: !thread.archived }, 'archive')}
            disabled={busy === 'archive'}
            className={cn('btn-icon', thread.archived && 'bg-neutral-200 text-neutral-700')}
            title={thread.archived ? 'Unarchive' : 'Archive'}
          >
            {busy === 'archive' ? <Spinner /> : <Archive size={15} />}
          </button>
          <button
            onClick={handleDelete}
            disabled={busy === 'delete'}
            className="btn-icon hover:bg-red-50 hover:text-red-600"
            title="Delete"
          >
            {busy === 'delete' ? <Spinner /> : <Trash2 size={15} />}
          </button>
        </div>
      </div>

      {/* Two-column: chat (left) + guest info (right) */}
      <div className="grid lg:grid-cols-[1fr_300px] gap-5 h-[calc(100vh-180px)]">
        {/* Chat */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="card overflow-hidden flex flex-col min-h-0"
        >
          <ThreadView threadId={params.threadId} as="admin" getAuthHeaders={getAuthHeaders} showHeader={false} />
        </motion.div>

        {/* Sidebar */}
        <motion.aside
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          className="card p-5 self-start lg:sticky lg:top-20"
        >
          <div className="flex items-center gap-3 mb-4">
            <Avatar name={thread.guestName} size="lg" />
            <div className="min-w-0">
              <p className="font-medium text-neutral-900 truncate">{thread.guestName}</p>
              <a
                href={`mailto:${thread.guestEmail}`}
                className="text-xs text-brand-600 hover:underline truncate inline-flex items-center gap-1"
              >
                {thread.guestEmail} <ExternalLink size={10} />
              </a>
            </div>
          </div>

          <div className="divider mb-4" />

          <dl className="space-y-2 text-xs">
            <Row label="Started">{formatShortDate(thread.createdAt)}</Row>
            <Row label="Last activity">{formatShortDate(thread.lastMessageAt)}</Row>
            <Row label="Status">
              <span className={thread.archived ? 'badge-neutral' : 'badge-success'}>
                {thread.archived ? 'Archived' : 'Active'}
              </span>
            </Row>
            <Row label="Unread (you)">{thread.unreadByAdmin}</Row>
          </dl>

          <div className="divider my-4" />

          <a
            href={`mailto:${thread.guestEmail}?subject=Re: ${encodeURIComponent(thread.subject)}`}
            className="btn-secondary w-full text-xs"
          >
            <Mail size={14} /> Reply via email
          </a>
        </motion.aside>
      </div>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-neutral-500">{label}</dt>
      <dd className="text-neutral-900 font-medium text-right">{children}</dd>
    </div>
  )
}
