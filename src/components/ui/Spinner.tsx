import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  size?: number
  className?: string
}

export function Spinner({ size = 16, className }: Props) {
  return <Loader2 size={size} className={cn('animate-spin', className)} />
}

export function FullPageSpinner({ label }: { label?: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-neutral-500">
      <Spinner size={28} className="text-brand-600" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  )
}
