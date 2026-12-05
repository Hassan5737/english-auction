import { Link } from 'react-router-dom'

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className={className} fill="none">
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="11" stroke="currentColor" strokeOpacity="0.28" />
      <path d="M11 15h18M13 15v4h14v-4M14 23h12M11 28h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M20 8.5v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="20" cy="7" r="1.6" fill="currentColor" />
    </svg>
  )
}

export function Brand() {
  return (
    <Link to="/" aria-label="English Auction — home" className="focus-ring group flex items-center gap-3 rounded-lg">
      <BrandMark className="size-10 text-champagne-300 transition-colors duration-300 group-hover:text-champagne-200" />
      <span className="leading-none">
        <span className="block font-display text-[1.3rem] tracking-[-0.02em] text-cream-50">
          English <span className="italic text-champagne-300">Auction</span>
        </span>
        <span className="mt-1.5 block text-[0.58rem] font-semibold uppercase tracking-[0.24em] text-cream-500">
          HassanNFT · Lot 0
        </span>
      </span>
    </Link>
  )
}
