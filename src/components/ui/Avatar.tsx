'use client'

import Image from 'next/image'
import { cn, getInitials } from '@/lib/utils'

interface Props {
  src?: string
  name: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizes = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-2xl',
}

export function Avatar({ src, name, size = 'md', className }: Props) {
  return (
    <div
      className={cn(
        'relative shrink-0 rounded-full overflow-hidden bg-brand-100 text-brand-700',
        'flex items-center justify-center font-medium',
        sizes[size],
        className,
      )}
    >
      {src ? (
        <Image src={src} alt={name} fill className="object-cover" sizes="80px" />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  )
}
