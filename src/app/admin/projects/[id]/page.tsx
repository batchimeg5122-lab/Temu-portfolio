'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Upload,
  X,
  Save,
  Star,
  Globe,
  Github,
  Image as ImageIcon,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/hooks/useAuth'
import { Spinner } from '@/components/ui/Spinner'
import { slugify } from '@/lib/utils'
import type { Project } from '@/types'

const CATEGORIES = ['Web App', 'Mobile App', 'API', 'UI/UX', 'Open Source', 'Other']
const COMMON_TECH = [
  'React',
  'Next.js',
  'TypeScript',
  'Node.js',
  'Python',
  'PostgreSQL',
  'MongoDB',
  'Firebase',
  'Docker',
  'AWS',
  'Tailwind CSS',
  'GraphQL',
  'PHP',
  'MySQL',
]

export default function ProjectEditorPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const isNew = params.id === 'new'
  const { getAuthHeaders } = useAuth()

  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(!isNew)
  const [form, setForm] = useState<Partial<Project>>({
    title: '',
    slug: '',
    description: '',
    longDescription: '',
    category: 'Web App',
    techStack: [],
    tags: [],
    liveUrl: '',
    githubUrl: '',
    featured: false,
    status: 'draft',
    imageUrl: '',
  })
  const [techInput, setTechInput] = useState('')
  const [tagInput, setTagInput] = useState('')

  // Load existing project
  const load = useCallback(async () => {
    if (isNew) return
    try {
      const headers = await getAuthHeaders()
      const res = await fetch(`/api/projects/${params.id}`, { headers })
      const json = await res.json()
      if (json.success) setForm(json.data)
      else toast.error('Failed to load project')
    } catch {
      toast.error('Failed to load project')
    } finally {
      setLoading(false)
    }
  }, [isNew, params.id, getAuthHeaders])

  useEffect(() => {
    load()
  }, [load])

  function update<K extends keyof Project>(field: K, value: Project[K]) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function handleTitleChange(title: string) {
    setForm((prev) => ({
      ...prev,
      title,
      // Auto-update slug only when creating or when slug was untouched
      slug: isNew || !prev.slug || prev.slug === slugify(prev.title ?? '') ? slugify(title) : prev.slug,
    }))
  }

  function addTech(tech: string) {
    const t = tech.trim()
    if (t && !form.techStack?.includes(t)) {
      update('techStack', [...(form.techStack ?? []), t])
    }
    setTechInput('')
  }

  function addTag(tag: string) {
    const t = tag.trim()
    if (t && !form.tags?.includes(t)) {
      update('tags', [...(form.tags ?? []), t])
    }
    setTagInput('')
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File too large (max 10MB)')
      return
    }
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', 'portfolio/projects')
      const headers = await getAuthHeaders()
      const res = await fetch('/api/upload', { method: 'POST', headers, body: formData })
      const json = await res.json()
      if (json.success) {
        update('imageUrl', json.data.secure_url)
        toast.success('Image uploaded')
      } else {
        toast.error(json.error || 'Upload failed')
      }
    } catch {
      toast.error('Upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title || !form.description) {
      toast.error('Title and description are required')
      return
    }
    setSaving(true)
    try {
      const headers = await getAuthHeaders()
      const url = isNew ? '/api/projects' : `/api/projects/${params.id}`
      const method = isNew ? 'POST' : 'PUT'
      const res = await fetch(url, {
        method,
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const json = await res.json()
      if (json.success) {
        toast.success(isNew ? 'Project created' : 'Project updated')
        router.push('/admin/projects')
      } else {
        toast.error(json.error || 'Save failed')
      }
    } catch {
      toast.error('Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spinner size={24} className="text-brand-600" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <Link href="/admin/projects" className="btn-icon" aria-label="Back">
          <ArrowLeft size={16} />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="display-3">{isNew ? 'New project' : 'Edit project'}</h1>
          <p className="text-xs text-neutral-400 font-mono mt-0.5">
            {form.slug || 'slug will appear here'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => update('featured', !form.featured)}
            className={
              form.featured
                ? 'btn-icon bg-brand-50 text-brand-600 hover:bg-brand-100'
                : 'btn-icon'
            }
            title="Toggle featured"
          >
            <Star size={16} className={form.featured ? 'fill-brand-600' : ''} />
          </button>
          <select
            value={form.status}
            onChange={(e) => update('status', e.target.value as Project['status'])}
            className="select py-2 text-xs w-auto pl-3 pr-8"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid md:grid-cols-2 gap-5"
      >
        {/* LEFT */}
        <div className="space-y-5">
          <div className="card p-5 space-y-4">
            <h2 className="font-medium text-sm text-neutral-900">Basic info</h2>
            <div>
              <label className="form-label">Title *</label>
              <input
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="input"
                placeholder="My awesome project"
                required
              />
            </div>
            <div>
              <label className="form-label">Slug</label>
              <input
                value={form.slug}
                onChange={(e) => update('slug', e.target.value)}
                className="input font-mono text-xs"
                placeholder="my-awesome-project"
              />
            </div>
            <div>
              <label className="form-label">Category</label>
              <select
                value={form.category}
                onChange={(e) => update('category', e.target.value)}
                className="select"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Short description *</label>
              <textarea
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                className="textarea min-h-[80px]"
                placeholder="Brief description shown in cards…"
                required
              />
            </div>
            <div>
              <label className="form-label">Full description</label>
              <textarea
                value={form.longDescription}
                onChange={(e) => update('longDescription', e.target.value)}
                className="textarea min-h-[140px]"
                placeholder="Detailed description, markdown supported…"
              />
            </div>
          </div>

          <div className="card p-5 space-y-4">
            <h2 className="font-medium text-sm text-neutral-900">Links</h2>
            <div>
              <label className="form-label">Live URL</label>
              <div className="relative">
                <Globe
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
                  size={14}
                />
                <input
                  type="url"
                  value={form.liveUrl}
                  onChange={(e) => update('liveUrl', e.target.value)}
                  className="input pl-10"
                  placeholder="https://myproject.com"
                />
              </div>
            </div>
            <div>
              <label className="form-label">GitHub URL</label>
              <div className="relative">
                <Github
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
                  size={14}
                />
                <input
                  type="url"
                  value={form.githubUrl}
                  onChange={(e) => update('githubUrl', e.target.value)}
                  className="input pl-10"
                  placeholder="https://github.com/user/repo"
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="space-y-5">
          {/* Cover image */}
          <div className="card p-5">
            <h2 className="font-medium text-sm text-neutral-900 mb-3">Cover image</h2>
            {form.imageUrl ? (
              <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-neutral-100 mb-3 group">
                <Image src={form.imageUrl} alt="Cover" fill className="object-cover" />
                <button
                  type="button"
                  onClick={() => update('imageUrl', '')}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white shadow-medium text-neutral-700 hover:text-red-600 flex items-center justify-center transition-colors"
                  aria-label="Remove image"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <label className="aspect-[16/10] rounded-xl border-2 border-dashed border-neutral-200 hover:border-brand-300 hover:bg-brand-50/30 flex flex-col items-center justify-center cursor-pointer transition-all mb-3 text-neutral-500">
                {uploading ? (
                  <Spinner size={22} className="text-brand-600" />
                ) : (
                  <>
                    <Upload className="mb-2" size={22} />
                    <p className="text-sm font-medium">Click to upload</p>
                    <p className="text-[11px] text-neutral-400 mt-1">PNG, JPG, WebP up to 10MB</p>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
              </label>
            )}
            <input
              value={form.imageUrl}
              onChange={(e) => update('imageUrl', e.target.value)}
              className="input text-xs"
              placeholder="Or paste image URL"
            />
          </div>

          {/* Tech */}
          <div className="card p-5">
            <h2 className="font-medium text-sm text-neutral-900 mb-3">Tech stack</h2>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {form.techStack?.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => update('techStack', form.techStack?.filter((x) => x !== t) ?? [])}
                  className="badge-brand inline-flex items-center gap-1 hover:bg-brand-100"
                >
                  {t}
                  <X size={10} />
                </button>
              ))}
            </div>
            <div className="flex gap-2 mb-3">
              <input
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addTech(techInput)
                  }
                }}
                className="input text-xs"
                placeholder="Add technology…"
              />
              <button
                type="button"
                onClick={() => addTech(techInput)}
                className="btn-secondary text-xs px-3 py-2"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1">
              {COMMON_TECH.filter((t) => !form.techStack?.includes(t)).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => addTech(t)}
                  className="text-[11px] px-2 py-1 rounded-md bg-neutral-100 text-neutral-600 hover:bg-brand-50 hover:text-brand-700 transition-colors"
                >
                  + {t}
                </button>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="card p-5">
            <h2 className="font-medium text-sm text-neutral-900 mb-3">Tags</h2>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {form.tags?.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => update('tags', form.tags?.filter((x) => x !== t) ?? [])}
                  className="badge-neutral inline-flex items-center gap-1 hover:bg-neutral-200"
                >
                  {t}
                  <X size={10} />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addTag(tagInput)
                  }
                }}
                className="input text-xs"
                placeholder="Add tag…"
              />
              <button
                type="button"
                onClick={() => addTag(tagInput)}
                className="btn-secondary text-xs px-3 py-2"
              >
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Submit row */}
        <div className="md:col-span-2 flex justify-end gap-2 mt-2">
          <Link href="/admin/projects" className="btn-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? (
              <>
                <Spinner /> Saving…
              </>
            ) : (
              <>
                <Save size={16} /> Save project
              </>
            )}
          </button>
        </div>
      </motion.form>
    </div>
  )
}

// Avoid lint warning for unused ImageIcon (kept for parity)
void ImageIcon
