'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Star,
  FolderKanban,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/hooks/useAuth'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { Spinner } from '@/components/ui/Spinner'
import { formatRelativeTime } from '@/lib/utils'
import type { Project } from '@/types'

export default function AdminProjectsPage() {
  const { getAuthHeaders } = useAuth()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'archived'>('all')
  const [busy, setBusy] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const headers = await getAuthHeaders()
      const res = await fetch('/api/projects', { headers })
      const json = await res.json()
      if (json.success) setProjects(json.data)
    } catch {
      toast.error('Failed to load projects')
    } finally {
      setLoading(false)
    }
  }, [getAuthHeaders])

  useEffect(() => {
    load()
  }, [load])

  const filtered = projects.filter((p) => {
    const matchSearch =
      !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'all' || p.status === statusFilter
    return matchSearch && matchStatus
  })

  async function handleDelete(p: Project) {
    if (!confirm(`Delete "${p.title}"? This cannot be undone.`)) return
    setBusy(p.id)
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`/api/projects/${p.id}`, { method: 'DELETE', headers })
      const json = await res.json()
      if (json.success) {
        setProjects((prev) => prev.filter((x) => x.id !== p.id))
        toast.success('Project deleted')
      } else {
        toast.error(json.error)
      }
    } catch {
      toast.error('Delete failed')
    } finally {
      setBusy(null)
    }
  }

  async function toggleStatus(p: Project) {
    const next = p.status === 'published' ? 'draft' : 'published'
    setBusy(p.id)
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`/api/projects/${p.id}`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      })
      const json = await res.json()
      if (json.success) {
        setProjects((prev) => prev.map((x) => (x.id === p.id ? { ...x, status: next } : x)))
        toast.success(`Project ${next}`)
      }
    } catch {
      toast.error('Failed')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-end justify-between mb-6 gap-3 flex-wrap">
        <div>
          <h1 className="display-3 mb-1">Projects</h1>
          <p className="text-sm text-neutral-500">
            {projects.length} total · manage your portfolio
          </p>
        </div>
        <Link href="/admin/projects/new" className="btn-primary">
          <Plus size={16} /> New project
        </Link>
      </div>

      {/* Search & filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
            size={16}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects…"
            className="input pl-11"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="select w-full md:w-44"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={projects.length === 0 ? 'No projects yet' : 'No matching projects'}
          description={
            projects.length === 0
              ? 'Create your first project to showcase your work.'
              : 'Try a different search or filter.'
          }
          action={
            projects.length === 0 ? (
              <Link href="/admin/projects/new" className="btn-primary">
                <Plus size={16} /> Create project
              </Link>
            ) : null
          }
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.025 }}
              className="card p-4 flex items-center gap-4 group hover:border-neutral-300 transition-colors"
            >
              {/* Thumb */}
              <div className="w-14 h-14 rounded-xl bg-neutral-100 shrink-0 overflow-hidden">
                {p.imageUrl ? (
                  <Image
                    src={p.imageUrl}
                    alt={p.title}
                    width={56}
                    height={56}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-neutral-400 font-display text-lg">
                    {p.title[0]}
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <h3 className="text-sm font-medium text-neutral-900 truncate">{p.title}</h3>
                  {p.featured && <Star size={12} className="text-brand-500 shrink-0 fill-brand-500" />}
                </div>
                <p className="text-xs text-neutral-500 truncate">{p.description}</p>
                <div className="flex items-center gap-2 mt-1.5">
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
                  <span className="text-[11px] text-neutral-400">{p.category}</span>
                  <span className="text-[11px] text-neutral-300">·</span>
                  <span className="text-[11px] text-neutral-400">
                    {formatRelativeTime(p.updatedAt)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => toggleStatus(p)}
                  className="btn-icon"
                  title={p.status === 'published' ? 'Unpublish' : 'Publish'}
                  disabled={busy === p.id}
                >
                  {p.status === 'published' ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
                <Link
                  href={`/admin/projects/${p.id}`}
                  className="btn-icon"
                  title="Edit"
                >
                  <Edit3 size={15} />
                </Link>
                <button
                  onClick={() => handleDelete(p)}
                  disabled={busy === p.id}
                  className="btn-icon hover:text-red-600 hover:bg-red-50"
                  title="Delete"
                >
                  {busy === p.id ? <Spinner /> : <Trash2 size={15} />}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
