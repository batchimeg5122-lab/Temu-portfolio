'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Save, Upload, Plus, X, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/hooks/useAuth'
import { Spinner } from '@/components/ui/Spinner'
import { generateId } from '@/lib/utils'
import type { About, Skill, Experience, Social } from '@/types'

const SKILL_CATEGORIES = ['Frontend', 'Backend', 'Database', 'DevOps', 'Tools', 'Design', 'Other']
const SOCIAL_PLATFORMS = ['github', 'linkedin', 'twitter', 'email', 'website', 'dribbble']

export default function AdminAboutPage() {
  const { getAuthHeaders } = useAuth()
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [about, setAbout] = useState<Partial<About>>({
    name: '',
    title: '',
    shortBio: '',
    bio: '',
    email: '',
    location: '',
    availability: 'Open to opportunities',
    skills: [],
    experience: [],
    education: [],
    socials: [],
    avatarUrl: '',
    resumeUrl: '',
  })

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/about')
      const json = await res.json()
      if (json.success && json.data) setAbout(json.data)
    } catch {
      /* silent */
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function update<K extends keyof About>(field: K, value: About[K]) {
    setAbout((prev) => ({ ...prev, [field]: value }))
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', 'portfolio/avatar')
      const headers = await getAuthHeaders()
      const res = await fetch('/api/upload', { method: 'POST', headers, body: formData })
      const json = await res.json()
      if (json.success) {
        update('avatarUrl', json.data.secure_url)
        toast.success('Avatar uploaded')
      } else {
        toast.error(json.error)
      }
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault()
    setSaving(true)
    try {
      const headers = await getAuthHeaders()
      const res = await fetch('/api/about', {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(about),
      })
      const json = await res.json()
      if (json.success) toast.success('About page updated')
      else toast.error(json.error || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  /* ----- Skill helpers ----- */
  function addSkill() {
    update('skills', [
      ...(about.skills ?? []),
      { id: generateId('sk'), name: '', category: 'Frontend', level: 3 },
    ])
  }
  function updateSkill(id: string, patch: Partial<Skill>) {
    update('skills', (about.skills ?? []).map((s) => (s.id === id ? { ...s, ...patch } : s)))
  }
  function removeSkill(id: string) {
    update('skills', (about.skills ?? []).filter((s) => s.id !== id))
  }

  /* ----- Social helpers ----- */
  function addSocial() {
    update('socials', [...(about.socials ?? []), { platform: 'github', url: '', icon: 'github' }])
  }
  function updateSocial(idx: number, patch: Partial<Social>) {
    const list = [...(about.socials ?? [])]
    list[idx] = { ...list[idx], ...patch }
    update('socials', list)
  }
  function removeSocial(idx: number) {
    update('socials', (about.socials ?? []).filter((_, i) => i !== idx))
  }

  /* ----- Experience helpers ----- */
  function addExperience() {
    update('experience', [
      ...(about.experience ?? []),
      {
        id: generateId('exp'),
        company: '',
        role: '',
        startDate: '',
        endDate: '',
        current: false,
        description: '',
        technologies: [],
      },
    ])
  }
  function updateExp(id: string, patch: Partial<Experience>) {
    update(
      'experience',
      (about.experience ?? []).map((e) => (e.id === id ? { ...e, ...patch } : e)),
    )
  }
  function removeExp(id: string) {
    update('experience', (about.experience ?? []).filter((e) => e.id !== id))
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-end justify-between mb-6 gap-3 flex-wrap">
        <div>
          <h1 className="display-3 mb-1">About page</h1>
          <p className="text-sm text-neutral-500">Manage your personal information</p>
        </div>
        <button onClick={() => handleSubmit()} disabled={saving} className="btn-primary">
          {saving ? <><Spinner /> Saving…</> : <><Save size={16} /> Save changes</>}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Profile */}
        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
          <h2 className="font-medium text-sm text-neutral-900 mb-5">Profile</h2>
          <div className="flex flex-col md:flex-row gap-6">
            {/* Avatar */}
            <div className="shrink-0">
              <div className="w-24 h-24 rounded-2xl bg-neutral-100 overflow-hidden mb-2 relative">
                {about.avatarUrl ? (
                  <Image src={about.avatarUrl} alt="Avatar" fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-neutral-400">
                    <User size={28} />
                  </div>
                )}
              </div>
              <label className="btn-secondary text-xs px-3 py-1.5 cursor-pointer w-full">
                {uploading ? (
                  <Spinner size={12} />
                ) : (
                  <>
                    <Upload size={12} /> Upload
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                  disabled={uploading}
                />
              </label>
            </div>

            <div className="flex-1 grid md:grid-cols-2 gap-3">
              <Field label="Full name">
                <input value={about.name ?? ''} onChange={(e) => update('name', e.target.value)} className="input" />
              </Field>
              <Field label="Title / role">
                <input value={about.title ?? ''} onChange={(e) => update('title', e.target.value)} className="input" />
              </Field>
              <Field label="Email">
                <input
                  type="email"
                  value={about.email ?? ''}
                  onChange={(e) => update('email', e.target.value)}
                  className="input"
                />
              </Field>
              <Field label="Location">
                <input
                  value={about.location ?? ''}
                  onChange={(e) => update('location', e.target.value)}
                  className="input"
                />
              </Field>
              <Field label="Availability">
                <input
                  value={about.availability ?? ''}
                  onChange={(e) => update('availability', e.target.value)}
                  className="input"
                />
              </Field>
              <Field label="Resume URL">
                <input
                  type="url"
                  value={about.resumeUrl ?? ''}
                  onChange={(e) => update('resumeUrl', e.target.value)}
                  className="input"
                />
              </Field>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <Field label="Short bio">
              <textarea
                value={about.shortBio ?? ''}
                onChange={(e) => update('shortBio', e.target.value)}
                className="textarea min-h-[70px]"
                placeholder="One-liner shown in hero"
              />
            </Field>
            <Field label="Full bio">
              <textarea
                value={about.bio ?? ''}
                onChange={(e) => update('bio', e.target.value)}
                className="textarea min-h-[120px]"
                placeholder="Detailed bio for the About section"
              />
            </Field>
          </div>
        </motion.section>

        {/* Socials */}
        <Section title="Social links" onAdd={addSocial}>
          {(about.socials ?? []).length === 0 ? (
            <p className="text-sm text-neutral-500">No social links yet.</p>
          ) : (
            <div className="space-y-2.5">
              {(about.socials ?? []).map((s, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <select
                    value={s.platform}
                    onChange={(e) => updateSocial(idx, { platform: e.target.value, icon: e.target.value })}
                    className="select w-36"
                  >
                    {SOCIAL_PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <input
                    value={s.url}
                    onChange={(e) => updateSocial(idx, { url: e.target.value })}
                    className="input flex-1"
                    placeholder="https://…"
                  />
                  <button type="button" onClick={() => removeSocial(idx)} className="btn-icon hover:text-red-600">
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Skills */}
        <Section title="Skills" onAdd={addSkill}>
          {(about.skills ?? []).length === 0 ? (
            <p className="text-sm text-neutral-500">No skills added.</p>
          ) : (
            <div className="space-y-2.5">
              {(about.skills ?? []).map((skill) => (
                <div key={skill.id} className="flex gap-2 items-center">
                  <input
                    value={skill.name}
                    onChange={(e) => updateSkill(skill.id, { name: e.target.value })}
                    className="input flex-1"
                    placeholder="Skill name"
                  />
                  <select
                    value={skill.category}
                    onChange={(e) => updateSkill(skill.id, { category: e.target.value })}
                    className="select w-32"
                  >
                    {SKILL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <select
                    value={skill.level}
                    onChange={(e) => updateSkill(skill.id, { level: Number(e.target.value) })}
                    className="select w-20"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n}/5
                      </option>
                    ))}
                  </select>
                  <button type="button" onClick={() => removeSkill(skill.id)} className="btn-icon hover:text-red-600">
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* Experience */}
        <Section title="Experience" onAdd={addExperience}>
          {(about.experience ?? []).length === 0 ? (
            <p className="text-sm text-neutral-500">No experience added.</p>
          ) : (
            <div className="space-y-3">
              {(about.experience ?? []).map((exp) => (
                <div key={exp.id} className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-3">
                  <div className="grid md:grid-cols-2 gap-3">
                    <input
                      value={exp.company}
                      onChange={(e) => updateExp(exp.id, { company: e.target.value })}
                      className="input"
                      placeholder="Company"
                    />
                    <input
                      value={exp.role}
                      onChange={(e) => updateExp(exp.id, { role: e.target.value })}
                      className="input"
                      placeholder="Role"
                    />
                    <input
                      type="month"
                      value={exp.startDate}
                      onChange={(e) => updateExp(exp.id, { startDate: e.target.value })}
                      className="input"
                    />
                    <div className="flex gap-2 items-center">
                      <input
                        type="month"
                        value={exp.endDate ?? ''}
                        onChange={(e) => updateExp(exp.id, { endDate: e.target.value })}
                        className="input flex-1"
                        disabled={exp.current}
                      />
                      <label className="inline-flex items-center gap-1.5 text-xs text-neutral-600 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={exp.current}
                          onChange={(e) => updateExp(exp.id, { current: e.target.checked })}
                          className="accent-brand-600"
                        />
                        Current
                      </label>
                    </div>
                  </div>
                  <textarea
                    value={exp.description}
                    onChange={(e) => updateExp(exp.id, { description: e.target.value })}
                    className="textarea min-h-[70px]"
                    placeholder="Description"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeExp(exp.id)}
                      className="btn-ghost text-xs text-red-600 hover:bg-red-50"
                    >
                      <X size={12} /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <><Spinner /> Saving…</> : <><Save size={16} /> Save all</>}
          </button>
        </div>
      </form>
    </div>
  )
}

/* ----- Tiny presentational helpers ----- */
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="form-label">{label}</label>
      {children}
    </div>
  )
}

function Section({
  title,
  onAdd,
  children,
}: {
  title: string
  onAdd: () => void
  children: React.ReactNode
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-medium text-sm text-neutral-900">{title}</h2>
        <button type="button" onClick={onAdd} className="btn-ghost text-xs">
          <Plus size={14} /> Add
        </button>
      </div>
      {children}
    </motion.section>
  )
}
