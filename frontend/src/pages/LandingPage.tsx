import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ArrowIcon } from '../components/ui/Button'

export function LandingPage() {
  useDocumentTitle('English Auction — HassanNFT Lot 0')

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-7xl flex-col justify-center px-[var(--page-gutter)] py-20">
      <p className="eyebrow text-champagne-400">Ethereum Sepolia · One lot, one winner</p>
      <h1 className="mt-6 max-w-3xl font-display text-5xl leading-[1.04] tracking-[-0.035em] text-cream-50 sm:text-6xl">
        The gavel falls <span className="italic text-gradient-gold">once</span>.
      </h1>
      <p className="mt-6 max-w-xl text-base leading-7 text-cream-400">
        A seven-day English auction for HassanNFT token 0. Every bid is an on-chain transaction; the contract holds
        the NFT in custody until settlement.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/auction" className="focus-ring inline-flex h-13 items-center gap-2 rounded-full border border-champagne-200/60 bg-gradient-to-b from-champagne-200 to-champagne-400 px-6 text-[0.9375rem] font-semibold text-ink-950">
          Enter the saleroom <ArrowIcon />
        </Link>
        <Link to="/activity" className="focus-ring inline-flex h-13 items-center gap-2 rounded-full border border-cream-100/15 px-6 text-[0.9375rem] font-semibold text-cream-100">
          View the ledger
        </Link>
      </div>
      <p className="mt-10 text-xs uppercase tracking-[0.2em] text-cream-500">Stage 1 scaffold — content follows</p>
      <noscript>
        <p className="mt-6 text-sm text-coral-300">This saleroom needs JavaScript to read the auction state.</p>
      </noscript>
    </section>
  )
}
