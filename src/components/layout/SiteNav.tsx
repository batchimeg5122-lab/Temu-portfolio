'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useThreadStorage } from '@/hooks/useThreadStorage'
import { Inbox } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  brandName?: string
}

export function SiteNav({ brandName = 'Portfolio' }: Props) {
  const pathname = usePathname()
  const { threads } = useThreadStorage()
  const hasThreads = threads.length > 0

  const navLinks = [
    { href: '/#work', label: 'Work' },
    { href: '/projects', label: 'Projects' },
    { href: '/#about', label: 'About' },
    { href: '/#contact', label: 'Contact' },
  ]

  return (
    <nav className="fixed top-0 inset-x-0 z-40 border-b border-neutral-200/80 backdrop-blur-md bg-white/80">
      <div className="container-app flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center font-display text-sm font-semibold">
            {brandName[0]?.toUpperCase()}
          </span>
          <span className="font-display text-lg text-neutral-900">{brandName}</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                pathname === link.href
                  ? 'text-brand-700 bg-brand-50'
                  : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100',
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {hasThreads && (
            <Link
              href={`/conversations/${threads[0].threadId}?token=${threads[0].accessToken}`}
              className="btn-ghost"
              title="Your conversations"
            >
              <Inbox size={16} />
              <span className="hidden sm:inline">Inbox</span>
              <span className="badge-brand text-[10px] px-1.5 py-0 leading-4">
                {threads.length}
              </span>
            </Link>
          )}
          <Link href="/admin/login" className="btn-secondary text-xs px-3 py-2">
            Admin
          </Link>
        </div>
      </div>
    </nav>
  )
}
