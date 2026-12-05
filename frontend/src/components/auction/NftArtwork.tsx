import { useState } from 'react'
import { cn } from '../../lib/cn'
import { Skeleton } from '../ui/Skeleton'

export function NftArtwork({
  name,
  tokenId,
  imageSources,
  isLoading = false,
  className,
  priority = false,
}: {
  name?: string
  tokenId?: bigint
  imageSources: string[]
  isLoading?: boolean
  className?: string
  priority?: boolean
}) {
  const sourceKey = imageSources.join('|')
  const [state, setState] = useState({ sourceKey, index: 0 })
  const sourceIndex = state.sourceKey === sourceKey ? state.index : 0
  const currentSource = imageSources[sourceIndex]
  const displayName = name ?? 'HassanNFT'
  const lotLabel = tokenId !== undefined ? `Token #${tokenId.toString()}` : 'Single lot'

  return (
    <div
      className={cn(
        'relative aspect-square w-full overflow-hidden rounded-2xl border border-champagne-300/25 bg-ink-900 shadow-[0_40px_120px_-60px_rgba(0,0,0,0.9)]',
        className,
      )}
    >
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,rgba(232,203,152,0.12),transparent_60%),linear-gradient(160deg,#1d1813,#0d0b08)]" />

      {isLoading ? (
        <Skeleton className="absolute inset-0 rounded-none" />
      ) : currentSource ? (
        <img
          key={currentSource}
          src={currentSource}
          alt={`${displayName} artwork${tokenId !== undefined ? ` for token ${tokenId.toString()}` : ''}`}
          className="absolute inset-0 size-full object-cover"
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          onError={() => setState({ sourceKey, index: sourceIndex + 1 })}
        />
      ) : (
        <ArtworkFallback name={displayName} lotLabel={lotLabel} />
      )}

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-cream-50/10" />

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-ink-950/95 via-ink-950/45 to-transparent p-4 pt-16 sm:p-5">
        <div>
          <p className="text-[0.58rem] font-semibold uppercase tracking-[0.22em] text-champagne-300/80">Lot</p>
          <p className="mt-1 font-display text-xl leading-none text-cream-50">
            {displayName} <span className="text-cream-400">· {lotLabel}</span>
          </p>
        </div>
        <span className="rounded-full border border-cream-100/15 bg-ink-950/60 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-cream-300 backdrop-blur">
          Sepolia
        </span>
      </div>
    </div>
  )
}

function ArtworkFallback({ name, lotLabel }: { name: string; lotLabel: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
      <div aria-hidden="true" className="absolute inset-5 rounded-xl border border-champagne-300/20" />
      <div aria-hidden="true" className="absolute inset-7 rounded-lg border border-champagne-300/10" />

      <svg aria-hidden="true" viewBox="0 0 48 48" className="relative size-14 text-champagne-300/80" fill="none">
        <path d="M8 16h32M11 16v6h26v-6M14 27h20M8 35h32" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M24 7v5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="24" cy="5.5" r="2" fill="currentColor" />
      </svg>

      <p className="relative mt-6 font-display text-3xl italic text-cream-50">{name}</p>
      <p className="relative mt-2 text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-cream-500">{lotLabel}</p>
      <p className="relative mt-6 max-w-[16rem] text-xs leading-5 text-cream-400">
        No artwork could be loaded. The lot remains valid on-chain.
      </p>
    </div>
  )
}
