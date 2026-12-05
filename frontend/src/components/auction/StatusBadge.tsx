import type { AuctionStatus } from '../../lib/auction'
import { Badge } from '../ui/Badge'

const presentation: Record<AuctionStatus, { label: string; tone: 'neutral' | 'gold' | 'sage' | 'outline' }> = {
  'not-started': { label: 'Not started', tone: 'neutral' },
  live: { label: 'Live', tone: 'sage' },
  'awaiting-settlement': { label: 'Awaiting settlement', tone: 'gold' },
  settled: { label: 'Settled', tone: 'outline' },
}

export function StatusBadge({ status, className }: { status?: AuctionStatus; className?: string }) {
  if (!status) {
    return (
      <Badge tone="neutral" dot className={className}>
        Checking chain
      </Badge>
    )
  }

  const { label, tone } = presentation[status]

  return (
    <Badge tone={tone} dot={status === 'live'} className={className}>
      {label}
    </Badge>
  )
}
