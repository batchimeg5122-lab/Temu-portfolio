'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import { ArrowLeft, MessageCircle } from 'lucide-react'
import { ThreadView } from '@/components/messages/ThreadView'
import { useThreadStorage } from '@/hooks/useThreadStorage'

export default function GuestConversationPage() {
  const params = useParams<{ threadId: string }>()
  const searchParams = useSearchParams()
  const { getThread } = useThreadStorage()

  // Token-ийг URL-аас эсвэл localStorage-аас аль алинаас нь олж авна
  const [token, setToken] = useState<string | null>(null)
  const [resolved, setResolved] = useState(false)

  useEffect(() => {
    const fromUrl = searchParams.get('token')
    if (fromUrl) {
      setToken(fromUrl)
    } else {
      const saved = getThread(params.threadId)
      if (saved) setToken(saved.accessToken)
    }
    setResolved(true)
  }, [params.threadId, searchParams, getThread])

  if (!resolved) {
    return null
  }

  if (!token) {
    return (
      <main className="min-h-screen bg-neutral-50 flex flex-col">
        <SimpleHeader />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="card max-w-md p-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
              <MessageCircle size={26} />
            </div>
            <h2 className="font-display text-2xl text-neutral-900 mb-2">
              Access token required
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed mb-5">
              This conversation needs a private access token. Make sure you&apos;re using the
              original link from your browser&apos;s history, or open it from the device you
              originally sent the message from.
            </p>
            <Link href="/" className="btn-primary">
              Back to home
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-neutral-50 flex flex-col">
      <SimpleHeader />
      <section className="flex-1 container-narrow py-6">
        <div className="card overflow-hidden h-[calc(100vh-160px)] flex flex-col">
          <ThreadView threadId={params.threadId} as="guest" accessToken={token} />
        </div>
        <p className="text-xs text-neutral-400 text-center mt-3">
          🔒 Private conversation — only you and the site owner can see this.
        </p>
      </section>
    </main>
  )
}

function SimpleHeader() {
  return (
    <nav className="border-b border-neutral-200 bg-white">
      <div className="container-app h-14 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900"
        >
          <ArrowLeft size={16} /> Back to portfolio
        </Link>
        <span className="eyebrow">Your conversation</span>
      </div>
    </nav>
  )
}
