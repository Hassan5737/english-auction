import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('max-w-2xl', className)}>
      {eyebrow ? <p className="eyebrow text-champagne-400/80">{eyebrow}</p> : null}
      <h2 className={cn('text-3xl tracking-[-0.03em] text-cream-50 sm:text-4xl', eyebrow && 'mt-3')}>{title}</h2>
      {description ? <p className="mt-4 text-[0.9375rem] leading-7 text-cream-400">{description}</p> : null}
    </div>
  )
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: string
  description: ReactNode
  action?: ReactNode
  icon?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col items-center rounded-2xl border border-dashed border-cream-100/12 px-6 py-14 text-center', className)}>
      {icon ? (
        <div className="mb-5 flex size-12 items-center justify-center rounded-full border border-champagne-300/20 bg-champagne-300/[0.06] text-champagne-300">
          {icon}
        </div>
      ) : null}
      <h3 className="font-display text-2xl text-cream-50">{title}</h3>
      <p className="mt-3 max-w-md text-sm leading-6 text-cream-400">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}
