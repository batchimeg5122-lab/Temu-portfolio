import { type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  icon: LucideIcon
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

export function EmptyState({ icon: Icon, title, description, action, className }: Props) {
  return (
    <div
      className={cn(
        'card p-12 text-center flex flex-col items-center',
        className,
      )}
    >
      <div className="w-14 h-14 rounded-2xl bg-neutral-100 text-neutral-400 flex items-center justify-center mb-4">
        <Icon size={24} strokeWidth={1.75} />
      </div>
      <h3 className="font-display text-xl text-neutral-900 mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-neutral-500 max-w-sm leading-relaxed mb-5">{description}</p>
      )}
      {action}
    </div>
  )
}
