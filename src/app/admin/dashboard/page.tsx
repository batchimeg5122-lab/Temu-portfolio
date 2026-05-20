'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  FolderKanban,
  MessageSquare,
  Image as ImageIcon,
  Eye,
  TrendingUp,
  Clock,
  ArrowRight,
  Inbox,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { Skeleton } from '@/components/ui/Skeleton'
import { Avatar } from '@/components/ui/Avatar'
import { formatRelativeTime, formatShortDate } from '@/lib/utils'
import type { DashboardStats } from '@/types'

export default function DashboardPage() {
  const { user, getAuthHeaders } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const headers = await getAuthHeaders()
      const res = await fetch('/api/admin/stats', { headers })
      const json = await res.json()
      if (json.success) setStats(json.data)
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [getAuthHeaders])

  useEffect(() => {
    load()
  }, [load])

  const cards = [
    {
      label: 'Projects',
      value: stats?.totalProjects ?? 0,
      sub: `${stats?.publishedProjects ?? 0} published`,
      icon: FolderKanban,
      href: '/admin/projects',
      tone: 'bg-brand-50 text-brand-600',
    },
    {
      label: 'Conversations',
      value: stats?.totalThreads ?? 0,
      sub: `${stats?.unreadThreads ?? 0} unread`,
      icon: MessageSquare,
      href: '/admin/messages',
      tone: 'bg-teal-50 text-teal-600',
    },
    {
      label: 'Media',
      value: stats?.totalMedia ?? '—',
      sub: 'images & videos',
      icon: ImageIcon,
      href: '/admin/media',
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Site',
      value: 'Live',
      sub: 'public portfolio',
      icon: Eye,
      href: '/',
      tone: 'bg-neutral-100 text-neutral-700',
    },
  ]

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="max-w-6xl mx-auto">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <p className="eyebrow mb-2">{today}</p>
        <h1 className="display-3 mb-1">
          Welcome back{user?.displayName ? `, ${user.displayName}` : ''} ✦
        </h1>
        <p className="text-neutral-500">Here&apos;s what&apos;s happening across your site.</p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((card, i) => {
          const Icon = card.icon
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Link
                href={card.href}
                className="card-hover p-5 block h-full"
              >
                <div className={`w-10 h-10 rounded-xl ${card.tone} flex items-center justify-center mb-3`}>
                  <Icon size={18} />
                </div>
                {loading ? (
                  <Skeleton className="h-8 w-16 mb-1" />
                ) : (
                  <p className="font-display text-3xl text-neutral-900">{card.value}</p>
                )}
                <p className="text-xs text-neutral-500 mt-0.5">{card.label}</p>
                <p className="text-[11px] text-neutral-400 mt-0.5">{card.sub}</p>
              </Link>
            </motion.div>
          )
        })}
      </div>

      {/* Recent activity */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Recent conversations */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="card p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Inbox size={14} className="text-brand-600" />
              <h2 className="font-medium text-sm text-neutral-900">Recent conversations</h2>
            </div>
            <Link
              href="/admin/messages"
              className="text-xs text-brand-600 hover:underline font-medium"
            >
              View all
            </Link>
          </div>
          <div className="space-y-1.5">
            {loading ? (
              [0, 1, 2].map((i) => <Skeleton key={i} className="h-14 rounded-xl" />)
            ) : stats?.recentThreads?.length ? (
              stats.recentThreads.map((t) => (
                <Link
                  key={t.id}
                  href={`/admin/messages/${t.id}`}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-neutral-50 transition-colors group"
                >
                  <Avatar name={t.guestName} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-neutral-900 truncate">
                        {t.guestName}
                      </p>
                      {t.unreadByAdmin > 0 && (
                        <span className="badge-brand text-[10px] px-1.5 py-0">
                          {t.unreadByAdmin}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-500 truncate">{t.subject}</p>
                  </div>
                  <span className="text-[11px] text-neutral-400 shrink-0">
                    {formatRelativeTime(t.lastMessageAt)}
                  </span>
                </Link>
              ))
            ) : (
              <p className="text-sm text-neutral-500 text-center py-6">No conversations yet.</p>
            )}
          </div>
        </motion.div>

        {/* Quick actions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={14} className="text-brand-600" />
            <h2 className="font-medium text-sm text-neutral-900">Quick actions</h2>
          </div>
          <div className="space-y-1.5">
            {[
              { label: 'Add new project', href: '/admin/projects/new', desc: 'Showcase your latest work' },
              { label: 'Update About info', href: '/admin/about', desc: 'Bio, skills, experience' },
              { label: 'Upload media', href: '/admin/media', desc: 'Images, videos, files' },
              { label: 'Check inbox', href: '/admin/messages', desc: 'Reply to people who reached out' },
            ].map((a) => (
              <Link
                key={a.href}
                href={a.href}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-neutral-50 transition-colors group"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-neutral-900 group-hover:text-brand-700">
                    {a.label}
                  </p>
                  <p className="text-xs text-neutral-500">{a.desc}</p>
                </div>
                <ArrowRight
                  size={14}
                  className="text-neutral-300 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all"
                />
              </Link>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent projects (bottom) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="card p-5 mt-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-brand-600" />
            <h2 className="font-medium text-sm text-neutral-900">Recent projects</h2>
          </div>
          <Link
            href="/admin/projects"
            className="text-xs text-brand-600 hover:underline font-medium"
          >
            View all
          </Link>
        </div>
        <div className="space-y-1.5">
          {loading ? (
            [0, 1, 2].map((i) => <Skeleton key={i} className="h-12 rounded-xl" />)
          ) : stats?.recentProjects?.length ? (
            stats.recentProjects.map((p) => (
              <Link
                key={p.id}
                href={`/admin/projects/${p.id}`}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-neutral-50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm text-neutral-900 truncate">{p.title}</p>
                  <p className="text-[11px] text-neutral-400">{formatShortDate(p.updatedAt)}</p>
                </div>
                <span
                  className={
                    p.status === 'published'
                      ? 'badge-success'
                      : p.status === 'draft'
                      ? 'badge-warning'
                      : 'badge-neutral'
                  }
                >
                  {p.status}
                </span>
              </Link>
            ))
          ) : (
            <p className="text-sm text-neutral-500 text-center py-6">No projects yet.</p>
          )}
        </div>
      </motion.div>
    </div>
  )
}
