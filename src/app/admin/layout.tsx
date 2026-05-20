'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  FolderKanban,
  User,
  Image as ImageIcon,
  MessageSquare,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/hooks/useAuth'
import { FullPageSpinner } from '@/components/ui/Spinner'
import { Avatar } from '@/components/ui/Avatar'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { href: '/admin/about', label: 'About', icon: User },
  { href: '/admin/media', label: 'Media', icon: ImageIcon },
  { href: '/admin/messages', label: 'Messages', icon: MessageSquare },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, loading, signOut } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // /admin/login дотор бол layout-ын chrome-ыг харуулахгүй.
  const isLoginRoute = pathname === '/admin/login'

  useEffect(() => {
    if (!loading && !user && !isLoginRoute) {
      router.push('/admin/login')
    }
  }, [user, loading, isLoginRoute, router])

  async function handleSignOut() {
    const res = await signOut()
    if (res.success) {
      toast.success('Signed out')
      router.push('/admin/login')
    }
  }

  if (loading) return <FullPageSpinner label="Loading…" />

  if (isLoginRoute) {
    // login хуудас өөрөө бүтэн screen layout үүсгэнэ
    return <>{children}</>
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-neutral-50 flex">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-neutral-900/40 z-40 lg:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:relative left-0 top-0 bottom-0 z-50 w-64 shrink-0',
          'bg-white border-r border-neutral-200',
          'transition-transform duration-300 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div className="flex flex-col h-full p-4">
          {/* Brand */}
          <Link href="/admin/dashboard" className="flex items-center gap-3 px-2 py-2 mb-4">
            <div className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center font-display text-lg font-semibold">
              A
            </div>
            <div>
              <p className="font-display text-base text-neutral-900 leading-tight">Admin</p>
              <p className="text-[11px] text-neutral-500">Portfolio CMS</p>
            </div>
          </Link>

          {/* Nav */}
          <nav className="flex-1 space-y-1 mt-2">
            <p className="px-3 text-[10px] uppercase tracking-widest text-neutral-400 font-semibold mb-2">
              Manage
            </p>
            <UnreadAwareNav pathname={pathname} onNavigate={() => setSidebarOpen(false)} />
          </nav>

          {/* Bottom */}
          <div className="space-y-1 pt-4 border-t border-neutral-200">
            <Link
              href="/"
              target="_blank"
              className="sidebar-link"
              onClick={() => setSidebarOpen(false)}
            >
              <ExternalLink size={16} /> View site
            </Link>
            <button
              onClick={handleSignOut}
              className="sidebar-link w-full text-left hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={16} /> Sign out
            </button>

            {/* User card */}
            <div className="mt-3 flex items-center gap-2.5 p-2 rounded-lg bg-neutral-100">
              <Avatar name={user.email ?? 'A'} size="sm" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-neutral-900 truncate">
                  {user.displayName ?? 'Admin'}
                </p>
                <p className="text-[11px] text-neutral-500 truncate">{user.email}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white/85 backdrop-blur-md border-b border-neutral-200 px-5 flex items-center gap-4 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen((s) => !s)}
            className="btn-icon lg:hidden"
            aria-label="Toggle menu"
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <p className="text-sm font-medium text-neutral-900">
            {navItems.find((n) => pathname.startsWith(n.href))?.label ?? 'Admin'}
          </p>
        </header>

        <main className="flex-1 overflow-auto p-5 md:p-8">{children}</main>
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------
   Nav unread badge (Messages-д тоо харуулна)
   ---------------------------------------------------------------- */
function UnreadAwareNav({
  pathname,
  onNavigate,
}: {
  pathname: string
  onNavigate: () => void
}) {
  const { getAuthHeaders } = useAuth()
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const headers = await getAuthHeaders()
        const res = await fetch('/api/admin/stats', { headers })
        const json = await res.json()
        if (!cancelled && json.success) setUnread(json.data?.unreadThreads ?? 0)
      } catch {
        // silent
      }
    }
    load()
    // 30 секунд тутамд шинэчилнэ — sidebar live counter эффект
    const interval = setInterval(load, 30_000)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [getAuthHeaders])

  return (
    <>
      {navItems.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + '/')
        const showBadge = href === '/admin/messages' && unread > 0
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn('sidebar-link', active && 'sidebar-link-active')}
          >
            <Icon size={16} />
            <span className="flex-1">{label}</span>
            {showBadge && (
              <span className="badge-brand text-[10px] px-1.5 py-0 leading-4">{unread}</span>
            )}
          </Link>
        )
      })}
    </>
  )
}
