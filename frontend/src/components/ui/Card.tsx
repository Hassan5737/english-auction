import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  accent?: boolean
  quiet?: boolean
}

export function Card({ children, className, accent = false, quiet = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl p-6 sm:p-7',
        accent ? 'panel panel-gold' : quiet ? 'panel-quiet rounded-2xl' : 'panel',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({
  eyebrow,
  title,
  aside,
  className,
}: {
  eyebrow?: string
  title: ReactNode
  aside?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div>
        {eyebrow ? <p className="eyebrow text-cream-500">{eyebrow}</p> : null}
        <div className={cn('font-display text-xl text-cream-50', eyebrow && 'mt-2')}>{title}</div>
      </div>
      {aside}
    </div>
  )
}
