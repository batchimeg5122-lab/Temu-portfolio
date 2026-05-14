import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Portfolio | Developer',
    template: '%s | Portfolio',
  },
  description: 'Full-stack developer portfolio showcasing projects, skills, and experience.',
  keywords: ['developer', 'portfolio', 'full-stack', 'nextjs', 'typescript'],
  authors: [{ name: 'Developer' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Developer Portfolio',
  },
  twitter: {
    card: 'summary_large_image',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1E1E18',
              color: '#F5F5F0',
              border: '1px solid rgba(232,255,0,0.2)',
              borderRadius: '12px',
              fontFamily: 'var(--font-body)',
              fontSize: '14px',
            },
            success: {
              iconTheme: {
                primary: '#E8FF00',
                secondary: '#0D0D0D',
              },
            },
            error: {
              iconTheme: {
                primary: '#FF6B35',
                secondary: '#0D0D0D',
              },
            },
          }}
        />
      </body>
    </html>
  )
}
