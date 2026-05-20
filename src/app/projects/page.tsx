'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowLeft, Search, FilterX } from 'lucide-react'
import { ProjectCard } from '@/components/portfolio/ProjectCard'
import { ProjectCardSkeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { useApi, useDebounce } from '@/hooks/useApi'
import type { Project } from '@/types'

const ALL_CATEGORIES = ['All', 'Web App', 'Mobile App', 'API', 'UI/UX', 'Open Source', 'Other']

export default function ProjectsPage() {
  const { data: projects, loading } = useApi<Project[]>('/api/projects?status=published')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const debouncedSearch = useDebounce(search, 200)

  const filtered = useMemo(() => {
    const list = projects ?? []
    return list.filter((p) => {
      const term = debouncedSearch.toLowerCase()
      const matchSearch =
        !term ||
        p.title.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.techStack?.some((t) => t.toLowerCase().includes(term))
      const matchCat = category === 'All' || p.category === category
      return matchSearch && matchCat
    })
  }, [projects, debouncedSearch, category])

  // Empty state when nothing matches
  const noResults = !loading && filtered.length === 0

  return (
    <main className="min-h-screen bg-neutral-50">
      {/* Compact nav */}
      <nav className="fixed top-0 inset-x-0 z-40 border-b border-neutral-200 bg-white/85 backdrop-blur-md">
        <div className="container-app h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
          >
            <ArrowLeft size={16} /> Back
          </Link>
          <span className="eyebrow text-neutral-500">All projects</span>
          <Link href="/admin/login" className="text-sm text-neutral-500 hover:text-neutral-900">
            Admin
          </Link>
        </div>
      </nav>

      <section className="container-app pt-28 md:pt-32 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-10"
        >
          <p className="eyebrow mb-2">Portfolio</p>
          <h1 className="display-1 mb-3">All projects.</h1>
          <p className="text-neutral-600">
            {loading
              ? 'Loading…'
              : `${filtered.length} ${filtered.length === 1 ? 'project' : 'projects'} — explore by category or search.`}
          </p>
        </motion.div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
              size={16}
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, tech, or description…"
              className="input pl-11"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {ALL_CATEGORIES.map((cat) => {
              const active = cat === category
              return (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={
                    active
                      ? 'inline-flex items-center px-4 py-2 rounded-full text-xs font-medium bg-brand-600 text-white shadow-soft'
                      : 'inline-flex items-center px-4 py-2 rounded-full text-xs font-medium bg-white border border-neutral-200 text-neutral-600 hover:border-brand-200 hover:text-brand-700 transition-colors'
                  }
                >
                  {cat}
                </button>
              )
            })}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <ProjectCardSkeleton key={i} />
            ))}
          </div>
        ) : noResults ? (
          <EmptyState
            icon={FilterX}
            title="No projects match"
            description="Try a different search term or clear the filters."
            action={
              <button
                onClick={() => {
                  setSearch('')
                  setCategory('All')
                }}
                className="btn-primary"
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((p, i) => (
              <ProjectCard key={p.id} project={p} index={i} />
            ))}
          </div>
        )}
      </section>

      <SiteFooter />
    </main>
  )
}
