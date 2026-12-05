import { formatCountdown } from '../../lib/format'
import { cn } from '../../lib/cn'

function spokenDuration(totalSeconds: number): string {
  const { days, hours, minutes, seconds } = formatCountdown(totalSeconds)
  const parts = [
    Number(days) > 0 ? `${Number(days)} ${Number(days) === 1 ? 'day' : 'days'}` : null,
    Number(hours) > 0 ? `${Number(hours)} ${Number(hours) === 1 ? 'hour' : 'hours'}` : null,
    Number(minutes) > 0 ? `${Number(minutes)} ${Number(minutes) === 1 ? 'minute' : 'minutes'}` : null,
    `${Number(seconds)} ${Number(seconds) === 1 ? 'second' : 'seconds'}`,
  ]
  return parts.filter(Boolean).join(' ')
}

export function Countdown({
  remainingSeconds,
  className,
  compact = false,
}: {
  remainingSeconds?: number
  className?: string
  compact?: boolean
}) {
  if (remainingSeconds === undefined) {
    return (
      <div className={cn('flex gap-2', className)} aria-hidden="true">
        {['days', 'hours', 'min', 'sec'].map((unit) => (
          <div key={unit} className="min-w-14 flex-1 rounded-lg border border-cream-100/10 bg-ink-950/30 px-3 py-2.5">
            <div className="skeleton h-6 w-10" />
            <div className="mt-2 text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-cream-500">{unit}</div>
          </div>
        ))}
      </div>
    )
  }

  const units = formatCountdown(remainingSeconds)

  if (compact) {
    return (
      <span className={cn('numeric tabular', className)}>
        {Number(units.days) > 0 ? `${Number(units.days)}d ` : ''}
        {units.hours}h {units.minutes}m {units.seconds}s
      </span>
    )
  }

  const cells = [
    { label: 'Days', value: units.days },
    { label: 'Hours', value: units.hours },
    { label: 'Minutes', value: units.minutes },
    { label: 'Seconds', value: units.seconds },
  ]

  return (
    <div
      role="timer"
      aria-label={`Time remaining: ${spokenDuration(remainingSeconds)}`}
      className={cn('grid grid-cols-4 gap-2 sm:gap-3', className)}
    >
      {cells.map((cell) => (
        <div
          key={cell.label}
          className="rounded-lg border border-cream-100/10 bg-ink-950/30 px-2 py-3 text-center sm:px-3 sm:py-4"
        >
          <span className="numeric block font-display text-2xl leading-none text-cream-50 sm:text-3xl">
            {cell.value}
          </span>
          <span className="mt-2 block text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-cream-500">
            {cell.label}
          </span>
        </div>
      ))}
    </div>
  )
}
