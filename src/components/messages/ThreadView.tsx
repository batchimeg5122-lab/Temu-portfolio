'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, MessageCircle, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import { Spinner } from '@/components/ui/Spinner'
import { Avatar } from '@/components/ui/Avatar'
import { apiFetch } from '@/hooks/useApi'
import { cn, formatRelativeTime, formatTime } from '@/lib/utils'
import type { ChatMessage, ConversationThread, MessageSender } from '@/types'

interface Props {
  threadId: string
  /** 'guest' эсвэл 'admin' — UI ялгаа болон auth header-ийг тогтооно */
  as: MessageSender
  /** Guest үед заавал (URL-аас унших): access token. Admin үед orhino. */
  accessToken?: string
  /** Admin үед: ID token авах функц */
  getAuthHeaders?: () => Promise<Record<string, string>>
  /** Header нэр харуулах эсэх (admin sidebar дотор давхардуулахгүйн тулд) */
  showHeader?: boolean
}

export function ThreadView({
  threadId,
  as,
  accessToken,
  getAuthHeaders,
  showHeader = true,
}: Props) {
  const [thread, setThread] = useState<ConversationThread | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auth helpers нэгтгэнэ
  const buildHeaders = useCallback(
    async (extra: Record<string, string> = {}): Promise<Record<string, string>> => {
      if (as === 'admin') {
        const h = (await getAuthHeaders?.()) ?? {}
        return { ...h, ...extra }
      }
      return { ...(accessToken ? { 'x-thread-token': accessToken } : {}), ...extra }
    },
    [as, accessToken, getAuthHeaders],
  )

  const apiUrl = useCallback(
    () => {
      if (as === 'guest' && accessToken) {
        return `/api/conversations/${threadId}?token=${accessToken}`
      }
      return `/api/conversations/${threadId}`
    },
    [as, accessToken, threadId],
  )

  // GET conversation
  const load = useCallback(async () => {
    setLoading(true)
    const headers = await buildHeaders()
    const res = await apiFetch<{ thread: ConversationThread; messages: ChatMessage[] }>(
      apiUrl(),
      { method: 'GET', headers },
    )
    if (res.success && res.data) {
      setThread(res.data.thread)
      setMessages(res.data.messages)
      setError(null)
    } else {
      setError(res.error ?? 'Failed to load')
    }
    setLoading(false)
  }, [apiUrl, buildHeaders])

  useEffect(() => {
    load()
  }, [load])

  // Auto-scroll on new message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages.length])

  // Send a message
  async function handleSend(e?: React.FormEvent) {
    e?.preventDefault()
    const body = draft.trim()
    if (!body) return
    if (sending) return

    setSending(true)
    const headers = await buildHeaders({ 'Content-Type': 'application/json' })
    const res = await apiFetch<ChatMessage>(apiUrl(), {
      method: 'POST',
      headers,
      body: JSON.stringify({ body }),
    })
    setSending(false)

    if (res.success && res.data) {
      setMessages((prev) => [...prev, res.data!])
      setDraft('')
    } else {
      toast.error(res.error || 'Failed to send')
    }
  }

  // Cmd/Ctrl + Enter submit
  function handleKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSend()
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <Spinner size={24} className="text-brand-600" />
      </div>
    )
  }

  if (error || !thread) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[400px] text-center p-6">
        <MessageCircle className="text-neutral-300 mb-3" size={36} />
        <p className="text-neutral-600 font-medium">{error ?? 'Conversation not found'}</p>
        <p className="text-sm text-neutral-500 mt-1">
          The link may be invalid or the conversation was deleted.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      {showHeader && (
        <div className="border-b border-neutral-200 px-6 py-4 flex items-center gap-4 bg-white">
          <Avatar name={thread.guestName} size="md" />
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-lg text-neutral-900 truncate">{thread.subject}</h3>
            <p className="text-xs text-neutral-500 truncate">
              {thread.guestName} · {thread.guestEmail}
            </p>
          </div>
          <span className="text-xs text-neutral-400 flex items-center gap-1 shrink-0">
            <Clock size={12} /> {formatRelativeTime(thread.lastMessageAt)}
          </span>
        </div>
      )}

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-6 space-y-3 bg-neutral-50"
      >
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} viewerSender={as} />
          ))}
        </AnimatePresence>

        {messages.length === 0 && (
          <div className="text-center text-neutral-400 text-sm py-12">
            No messages yet.
          </div>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSend}
        className="border-t border-neutral-200 bg-white p-3 md:p-4"
      >
        <div className="flex items-end gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
            placeholder={
              as === 'admin'
                ? `Reply to ${thread.guestName}…`
                : 'Write your reply…'
            }
            className="textarea min-h-[44px] max-h-[160px] py-2.5 resize-none"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            className="btn-primary h-[44px] aspect-square !p-0"
            aria-label="Send message"
          >
            {sending ? <Spinner /> : <Send size={16} />}
          </button>
        </div>
        <p className="text-[11px] text-neutral-400 mt-1.5 px-1 hidden sm:block">
          Press ⌘/Ctrl + Enter to send
        </p>
      </form>
    </div>
  )
}

/* ----- Bubble component ------------------------------------------- */
function MessageBubble({
  message,
  viewerSender,
}: {
  message: ChatMessage
  viewerSender: MessageSender
}) {
  // viewer бол: дотогшоо нь өөрөө бичсэн → баруун тийш дэлгэрэнгүй
  const isMine = message.sender === viewerSender
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className={cn('flex flex-col gap-1', isMine ? 'items-end' : 'items-start')}
    >
      <div
        className={cn(
          isMine ? 'msg-bubble-admin' : 'msg-bubble-user',
          // bubble background-ийг view talaas ondoo bolgoh
          isMine ? 'bg-brand-600 text-white rounded-br-md' : 'bg-white border border-neutral-200 text-neutral-900 rounded-bl-md',
        )}
      >
        {message.body}
      </div>
      <span className="text-[10px] text-neutral-400 px-1">
        {formatTime(message.createdAt)}
      </span>
    </motion.div>
  )
}
