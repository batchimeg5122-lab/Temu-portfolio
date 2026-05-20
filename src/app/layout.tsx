import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Portfolio · Developer',
    template: '%s · Portfolio',
  },
  description: 'Full-stack developer portfolio — projects, skills, and a direct line to me.',
  keywords: ['developer', 'portfolio', 'full-stack', 'nextjs', 'typescript'],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Developer Portfolio',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: '#FFFFFF',
              color: '#18181B',
              border: '1px solid #E4E4E7',
              borderRadius: '12px',
              fontFamily: 'var(--font-sans)',
              fontSize: '14px',
              padding: '12px 16px',
              boxShadow: '0 4px 16px -2px rgba(0,0,0,0.08)',
            },
            success: {
              iconTheme: { primary: '#4F46E5', secondary: '#FFFFFF' },
            },
            error: {
              iconTheme: { primary: '#EF4444', secondary: '#FFFFFF' },
            },
          }}
        />
      </body>
    </html>
  )
}
