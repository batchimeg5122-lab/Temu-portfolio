import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatDistanceToNow } from 'date-fns'

// =====================================================
// className merge
// =====================================================
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

// =====================================================
// String helpers
// =====================================================
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text
  return text.slice(0, length).trimEnd() + '…'
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

// =====================================================
// Date helpers
// =====================================================
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('mn-MN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function formatShortDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatTime(dateString: string): string {
  return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function formatRelativeTime(dateString: string): string {
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true })
  } catch {
    return ''
  }
}

// =====================================================
// File / size helpers
// =====================================================
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

// =====================================================
// Misc
// =====================================================
export function generateId(prefix = ''): string {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  return prefix ? `${prefix}_${id}` : id
}

export function generateAccessToken(): string {
  // 32 character secret token for guest thread access
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let token = ''
  for (let i = 0; i < 32; i++) {
    token += chars[Math.floor(Math.random() * chars.length)]
  }
  return token
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// =====================================================
// Tech color palette (chip color)
// =====================================================
export const TECH_COLORS: Record<string, string> = {
  React: '#61DAFB',
  'Next.js': '#000000',
  TypeScript: '#3178C6',
  JavaScript: '#F7DF1E',
  'Node.js': '#339933',
  Python: '#3776AB',
  Firebase: '#FFCA28',
  MongoDB: '#47A248',
  PostgreSQL: '#336791',
  'Tailwind CSS': '#06B6D4',
  Docker: '#2496ED',
  AWS: '#FF9900',
  Vercel: '#000000',
  GraphQL: '#E10098',
  Redis: '#DC382D',
  'Vue.js': '#4FC08D',
  PHP: '#777BB4',
  MySQL: '#4479A1',
}
