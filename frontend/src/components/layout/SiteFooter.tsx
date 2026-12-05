import { Link } from 'react-router-dom'
import { appConfig } from '../../config'
import { formatAddress } from '../../lib/format'
import { links } from '../../lib/links'
import { BrandMark } from '../brand/Brand'
import { ExternalIcon } from '../ui/Button'

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" className="size-2.5" fill="none">
      <path d="m2.5 6.2 2.2 2.2 4.8-4.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function FooterLink({ href, children, external = true }: { href: string; children: React.ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      className="link-underline inline-flex items-center gap-1.5 text-cream-300 hover:text-champagne-200"
      {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
    >
      {children}
      <ExternalIcon />
    </a>
  )
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-cream-100/[0.08]">
      <div className="mx-auto max-w-7xl px-[var(--page-gutter)] py-14">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3 text-champagne-300">
              <BrandMark className="size-9" />
              <span className="font-display text-lg text-cream-50">English Auction</span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-6 text-cream-400">
              A single on-chain lot on Ethereum Sepolia. Seven days of ascending ETH bids, contract-held
              custody, and permissionless settlement.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2" aria-label="Verified EnglishAuction sources">
              <span className="eyebrow mr-1 text-cream-500">Verified source</span>
              <a
                href={links.auctionEtherscan}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 rounded-full border border-sage-400/25 bg-sage-400/[0.08] px-2.5 py-1 text-[0.6875rem] font-semibold text-sage-300 transition-colors hover:border-sage-400/45"
              >
                <CheckIcon /> Etherscan
              </a>
              <a
                href={links.auctionBlockscout}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 rounded-full border border-sage-400/25 bg-sage-400/[0.08] px-2.5 py-1 text-[0.6875rem] font-semibold text-sage-300 transition-colors hover:border-sage-400/45"
              >
                <CheckIcon /> Blockscout
              </a>
              <a
                href={links.sourcifyAuction}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 rounded-full border border-sage-400/25 bg-sage-400/[0.08] px-2.5 py-1 text-[0.6875rem] font-semibold text-sage-300 transition-colors hover:border-sage-400/45"
              >
                <CheckIcon /> Sourcify
              </a>
            </div>
          </div>

          <div>
            <h2 className="eyebrow text-cream-500">The contracts</h2>
            <ul className="mt-5 space-y-3.5 text-sm">
              <li>
                <FooterLink href={links.auctionEtherscan}>
                  Auction · {formatAddress(appConfig.auctionAddress)}
                </FooterLink>
              </li>
              <li>
                <FooterLink href={links.deployTx}>Deployment transaction</FooterLink>
              </li>
              <li>
                <FooterLink href={links.nftEtherscan}>
                  HassanNFT · {formatAddress(appConfig.nftAddress)}
                </FooterLink>
              </li>
              <li>
                <FooterLink href={links.nftProject}>NFT project repository</FooterLink>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="eyebrow text-cream-500">Built by</h2>
            <ul className="mt-5 space-y-3.5 text-sm">
              <li>
                <FooterLink href={links.github}>GitHub · Hassan5737</FooterLink>
              </li>
              <li>
                <FooterLink href={links.linkedin}>LinkedIn · Hassan Ahmed Assad</FooterLink>
              </li>
              <li>
                <Link to="/activity" className="link-underline text-cream-300 hover:text-champagne-200">
                  Activity ledger
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-cream-100/[0.07] pt-6 text-xs text-cream-500 sm:flex-row sm:items-center sm:justify-between">
          <p>Ethereum Sepolia · Chain 11155111 · Testnet assets carry no real value.</p>
          <p className="numeric">EnglishAuction · HassanNFT Lot 0</p>
        </div>
      </div>
    </footer>
  )
}
