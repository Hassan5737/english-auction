import { formatEther } from 'viem'

const wholeNumber = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
const utcDate = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
})
const utcShortDate = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatEth(value: bigint, maximumFractionDigits = 18): string {
  const raw = formatEther(value)
  const [whole, fraction = ''] = raw.split('.')
  const trimmed = fraction.slice(0, maximumFractionDigits).replace(/0+$/, '')
  return trimmed ? `${wholeNumber.format(Number(whole))}.${trimmed}` : wholeNumber.format(Number(whole))
}

export function formatEthWithSymbol(value: bigint, maximumFractionDigits = 6): string {
  return `${formatEth(value, maximumFractionDigits)} ETH`
}

export function formatAddress(address: string, visible = 4): string {
  if (address.length <= visible * 2 + 2) return address
  return `${address.slice(0, visible + 2)}…${address.slice(-visible)}`
}

export function formatTokenId(tokenId: bigint): string {
  return `#${tokenId.toString()}`
}

export function formatUtcDateTime(timestampSeconds: bigint): string {
  return `${utcDate.format(new Date(Number(timestampSeconds) * 1000))} UTC`
}

export function formatUtcDate(timestampSeconds: bigint): string {
  return utcShortDate.format(new Date(Number(timestampSeconds) * 1000))
}

export function formatCountdown(totalSeconds: number): {
  days: string
  hours: string
  minutes: string
  seconds: string
} {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const days = Math.floor(safe / 86_400)
  const hours = Math.floor((safe % 86_400) / 3_600)
  const minutes = Math.floor((safe % 3_600) / 60)
  const seconds = safe % 60
  const pad = (value: number) => value.toString().padStart(2, '0')
  return {
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
  }
}

export function formatCompactDuration(totalSeconds: number): string {
  const { days, hours, minutes, seconds } = formatCountdown(totalSeconds)
  const parts = [days !== '00' ? `${Number(days)}d` : null, `${Number(hours)}h`, `${Number(minutes)}m`, `${Number(seconds)}s`]
  return parts.filter(Boolean).join(' ')
}
