import { cn } from '../../lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'border border-champagne-200/60 bg-gradient-to-b from-champagne-200 to-champagne-400 text-ink-950 shadow-[0_16px_40px_-20px_rgba(232,203,152,0.75)] hover:from-champagne-100 hover:to-champagne-300 active:from-champagne-300 active:to-champagne-400',
  secondary:
    'border border-cream-100/15 bg-cream-100/[0.045] text-cream-100 hover:border-cream-100/25 hover:bg-cream-100/[0.08] active:bg-cream-100/[0.06]',
  ghost: 'border border-transparent text-cream-300 hover:bg-cream-100/[0.06] hover:text-cream-50',
  danger:
    'border border-coral-400/35 bg-coral-500/[0.12] text-coral-300 hover:border-coral-400/55 hover:bg-coral-500/[0.18]',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-[0.8125rem]',
  md: 'h-11 px-5 text-sm',
  lg: 'h-13 px-6 text-[0.9375rem]',
}

export function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string): string {
  return cn(
    'focus-ring inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold tracking-[-0.01em] transition-all duration-200 ease-soft',
    'disabled:pointer-events-none disabled:opacity-40',
    variantClasses[variant],
    sizeClasses[size],
    className,
  )
}
