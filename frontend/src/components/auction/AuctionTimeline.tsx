import { AUCTION_STEPS, statusStepIndex } from '../../lib/auctionDisplay'
import type { AuctionStatus } from '../../lib/auction'
import { cn } from '../../lib/cn'

export function AuctionTimeline({ status }: { status?: AuctionStatus }) {
  const activeIndex = statusStepIndex(status)

  return (
    <ol aria-label="Auction progress" className="grid grid-cols-4 gap-2 sm:gap-4">
      {AUCTION_STEPS.map((step, index) => {
        const isActive = index === activeIndex
        const isComplete = activeIndex >= 0 && index < activeIndex
        return (
          <li key={step.key} aria-current={isActive ? 'step' : undefined} className="relative">
            <div
              aria-hidden="true"
              className={cn(
                'h-1 rounded-full transition-colors duration-500',
                isComplete ? 'bg-sage-400/60' : isActive ? 'bg-champagne-300/80' : 'bg-cream-100/10',
              )}
            />
            <p
              className={cn(
                'mt-2.5 text-[0.6rem] font-semibold uppercase leading-4 tracking-[0.12em] sm:text-[0.65rem] sm:tracking-[0.16em]',
                isActive ? 'text-champagne-200' : isComplete ? 'text-sage-300' : 'text-cream-500',
              )}
            >
              {step.label}
            </p>
          </li>
        )
      })}
    </ol>
  )
}
