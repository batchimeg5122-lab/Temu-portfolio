import Link from 'next/link'
import type { About } from '@/types'

export function SiteFooter({ about }: { about?: About | null }) {
  return (
    <footer className="border-t border-neutral-200 mt-24">
      <div className="container-app py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-neutral-500">
          <p>
            © {new Date().getFullYear()} {about?.name ?? 'Developer'}. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/projects" className="hover:text-neutral-900 transition-colors">
              Projects
            </Link>
            <Link href="/#contact" className="hover:text-neutral-900 transition-colors">
              Contact
            </Link>
            <Link href="/admin/login" className="hover:text-neutral-900 transition-colors">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
