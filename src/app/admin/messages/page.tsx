'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Inbox, Search, Star, Archive } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/hooks/useAuth'
import { ThreadRowSkeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { Avatar } from '@/components/ui/Avatar'
import { cn, formatRelativeTime } from '@/lib/utils'
import type { ConversationThread } from '@/types'

type Filter = 'all' | 'unread' | 'starred' | 'archived'

export default function AdminMessagesPage() {
  const { getAuthHeaders } = useAuth()
  const [threads, setThreads] = useState<ConversationThread[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const load = useCallback(async () => {
    try {
      const headers = await getAuthHeaders()
      const res = await fetch('/api/conversations', { headers })
      const json = await res.json()
      if (json.success) setThreads(json.data)
    } catch {
      toast.error('Failed to load conversations')
    } finally {
      setLoading(false)
    }
  }, [getAuthHeaders])

  useEffect(() => {
    load()
  }, [load])

  const visible = threads.filter((t) => {
    if (filter === 'unread' && t.unreadByAdmin === 0) return false
    if (filter === 'starred' && !t.starred) return false
    if (filter === 'archived' && !t.archived) return false
    if (filter === 'all' && t.archived) return false // hide archived from "all" by default
    if (search) {
      const term = search.toLowerCase()
      return (
        t.guestName.toLowerCase().includes(term) ||
        t.guestEmail.toLowerCase().includes(term) ||
        t.subject.toLowerCase().includes(term) ||
        t.lastMessage.toLowerCase().includes(term)
      )
    }
    return true
  })

  const totalUnread = threads.filter((t) => t.unreadByAdmin > 0 && !t.archived).length
  const totalStarred = threads.filter((t) => t.starred && !t.archived).length
  const totalArchived = threads.filter((t) => t.archived).length

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="display-3 mb-1">Messages</h1>
        <p className="text-sm text-neutral-500">
          {threads.length} {threads.length === 1 ? 'conversation' : 'conversations'} ·{' '}
          <span className="text-brand-600 font-medium">{totalUnread} unread</span>
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
            size={16}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, subject…"
            className="input pl-11"
          />
        </div>
        <div className="flex gap-1 p-1 rounded-xl bg-neutral-100">
          <FilterPill active={filter === 'all'} onClick={() => setFilter('all')}>
            All
          </FilterPill>
          <FilterPill active={filter === 'unread'} onClick={() => setFilter('unread')}>
            Unread {totalUnread > 0 && <span className="ml-1 text-[10px]">({totalUnread})</span>}
          </FilterPill>
          <FilterPill active={filter === 'starred'} onClick={() => setFilter('starred')}>
            <Star size={12} className="inline" />
            {totalStarred > 0 && <span className="ml-1 text-[10px]">({totalStarred})</span>}
          </FilterPill>
          <FilterPill active={filter === 'archived'} onClick={() => setFilter('archived')}>
            <Archive size={12} className="inline" />
            {totalArchived > 0 && <span className="ml-1 text-[10px]">({totalArchived})</span>}
          </FilterPill>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <ThreadRowSkeleton key={i} />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={
            threads.length === 0
              ? 'No conversations yet'
              : filter !== 'all'
              ? `No ${filter} conversations`
              : 'Nothing here'
          }
          description={
            threads.length === 0
              ? 'When someone messages you through the contact form, the conversation will appear here.'
              : undefined
          }
        />
      ) : (
        <div className="space-y-2">
          {visible.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
            >
              <Link
                href={`/admin/messages/${t.id}`}
                className={cn(
                  'card p-4 flex items-center gap-4 transition-all',
                  'hover:border-brand-300 hover:shadow-medium',
                  t.unreadByAdmin > 0 && 'border-l-4 border-l-brand-600',
                )}
              >
                <Avatar name={t.guestName} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p
                      className={cn(
                        'text-sm truncate',
                        t.unreadByAdmin > 0 ? 'font-semibold text-neutral-900' : 'text-neutral-700',
                      )}
                    >
                      {t.guestName}
                    </p>
                    {t.starred && <Star size={11} className="text-brand-500 fill-brand-500 shrink-0" />}
                    {t.archived && <Archive size={11} className="text-neutral-400 shrink-0" />}
                  </div>
                  <p
                    className={cn(
                      'text-xs truncate',
                      t.unreadByAdmin > 0 ? 'text-neutral-700 font-medium' : 'text-neutral-500',
                    )}
                  >
                    <span className="text-neutral-400">{t.subject} · </span>
                    {t.lastMessage}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-[11px] text-neutral-400">
                    {formatRelativeTime(t.lastMessageAt)}
                  </span>
                  {t.unreadByAdmin > 0 && (
                    <span className="badge-brand text-[10px] px-1.5 py-0">{t.unreadByAdmin}</span>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
        active
          ? 'bg-white text-neutral-900 shadow-soft'
          : 'text-neutral-600 hover:text-neutral-900',
      )}
    >
      {children}
    </button>
  )
}
