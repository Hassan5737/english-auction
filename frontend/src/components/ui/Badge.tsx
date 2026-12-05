import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

type BadgeTone = 'neutral' | 'gold' | 'sage' | 'coral' | 'outline'

const tones: Record<BadgeTone, string> = {
  neutral: 'border-cream-100/12 bg-cream-100/[0.05] text-cream-300',
  gold: 'border-champagne-300/25 bg-champagne-300/[0.09] text-champagne-200',
  sage: 'border-sage-400/25 bg-sage-400/[0.09] text-sage-300',
  coral: 'border-coral-400/30 bg-coral-400/[0.09] text-coral-300',
  outline: 'border-cream-100/15 bg-transparent text-cream-300',
}

export function Badge({
  children,
  tone = 'neutral',
  dot = false,
  className,
}: {
  children: ReactNode
  tone?: BadgeTone
  dot?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.14em]',
        tones[tone],
        className,
      )}
    >
      {dot ? <span aria-hidden="true" className="size-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  )
}
