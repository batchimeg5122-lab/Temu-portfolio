'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, MessageCircle, ArrowRight, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { Spinner } from '@/components/ui/Spinner'
import { apiFetch } from '@/hooks/useApi'
import { useThreadStorage } from '@/hooks/useThreadStorage'

interface CreatedThread {
  threadId: string
  accessToken: string
  subject: string
}

export function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [created, setCreated] = useState<CreatedThread | null>(null)
  const { addThread } = useThreadStorage()

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error('Please fill in all required fields')
      return
    }

    setLoading(true)
    const res = await apiFetch<CreatedThread>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(form),
    })
    setLoading(false)

    if (res.success && res.data) {
      addThread({
        threadId: res.data.threadId,
        accessToken: res.data.accessToken,
        subject: res.data.subject,
        guestEmail: form.email,
        createdAt: new Date().toISOString(),
      })
      setCreated(res.data)
      setForm({ name: '', email: '', subject: '', message: '' })
      toast.success('Message sent!')
    } else {
      toast.error(res.error || 'Failed to send')
    }
  }

  return (
    <AnimatePresence mode="wait">
      {created ? (
        <motion.div
          key="success"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          className="card p-8 md:p-10 text-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={28} strokeWidth={2} />
          </div>
          <h3 className="font-display text-2xl text-neutral-900 mb-2">Message sent ✦</h3>
          <p className="text-neutral-600 max-w-md mx-auto mb-6 leading-relaxed">
            Thanks for reaching out. I&apos;ll reply directly in your conversation.
            You can come back anytime to see new replies.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href={`/conversations/${created.threadId}?token=${created.accessToken}`}
              className="btn-primary"
            >
              <MessageCircle size={16} /> Open conversation <ArrowRight size={14} />
            </Link>
            <button
              type="button"
              onClick={() => setCreated(null)}
              className="btn-secondary"
            >
              Send another
            </button>
          </div>
          <p className="text-xs text-neutral-400 mt-6 font-mono">
            Tip: your conversation is stored on this browser. Bookmark the link to access from
            other devices.
          </p>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          onSubmit={handleSubmit}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="card p-6 md:p-8 space-y-5"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="form-label">
                Name <span className="text-danger">*</span>
              </label>
              <input
                id="name"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                className="input"
                placeholder="Jane Doe"
                required
              />
            </div>
            <div>
              <label htmlFor="email" className="form-label">
                Email <span className="text-danger">*</span>
              </label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                className="input"
                placeholder="jane@example.com"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="subject" className="form-label">
              Subject
            </label>
            <input
              id="subject"
              value={form.subject}
              onChange={(e) => update('subject', e.target.value)}
              className="input"
              placeholder="Project inquiry, collaboration, or just hello…"
            />
          </div>

          <div>
            <label htmlFor="message" className="form-label">
              Message <span className="text-danger">*</span>
            </label>
            <textarea
              id="message"
              value={form.message}
              onChange={(e) => update('message', e.target.value)}
              className="textarea"
              placeholder="Tell me about your project, your timeline, or just what's on your mind…"
              required
            />
            <p className="form-hint">
              I&apos;ll reply in a conversation thread you can re-open from this device anytime.
            </p>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? (
              <>
                <Spinner /> Sending…
              </>
            ) : (
              <>
                <Send size={16} /> Send message
              </>
            )}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
