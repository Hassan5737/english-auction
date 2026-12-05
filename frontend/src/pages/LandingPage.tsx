import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { appConfig } from '../config'
import { formatAddress, formatEthWithSymbol, formatUtcDateTime } from '../lib/format'
import { links } from '../lib/links'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useAuctionState, useNftCollection } from '../hooks/useAuction'
import { useNftMetadata } from '../lib/nft'
import { Countdown } from '../components/auction/Countdown'
import { NftArtwork } from '../components/auction/NftArtwork'
import { StatusBadge } from '../components/auction/StatusBadge'
import { AddressLink } from '../components/ui/AddressLink'
import { ArrowIcon, ExternalIcon } from '../components/ui/Button'
import { SectionHeading } from '../components/ui/Section'

const statusCopy = {
  'not-started':
    'Bidding has not opened. The seller must approve the auction contract, then start the seven-day clock. Starting is irreversible.',
  live: 'Bidding is open. Every bid is final, and outbid funds wait in the contract until their owner withdraws them.',
  'awaiting-settlement':
    'The clock has run out. Settlement is permissionless: anyone can call end() to deliver the lot and release the winning bid.',
  settled: 'Settled. The contract has transferred the lot and the winning bid according to its own rules.',
} as const

function sameAddress(a?: string, b?: string): boolean {
  return Boolean(a && b && a.toLowerCase() === b.toLowerCase())
}

function custodyLabel({
  owner,
  seller,
  auction,
  highestBidder,
  started,
  ended,
}: {
  owner?: string
  seller?: string
  auction: string
  highestBidder?: string
  started?: boolean
  ended?: boolean
}): string {
  if (!owner) return 'Reading custody from the NFT'
  if (sameAddress(owner, auction)) return 'Held in escrow by the auction contract'
  if (ended && sameAddress(owner, highestBidder)) return 'Transferred to the winning bidder'
  if (sameAddress(owner, seller)) return started ? 'Returned to the seller' : 'Still held by the seller'
  return 'Held by another account'
}

function Rule({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-3 text-sm leading-6 text-cream-300">
      <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-champagne-400/70" />
      <span>{children}</span>
    </li>
  )
}

function VerifiedPill({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="inline-flex items-center gap-1.5 rounded-full border border-sage-400/25 bg-sage-400/[0.08] px-2.5 py-1 text-[0.6875rem] font-semibold text-sage-300 transition-colors hover:border-sage-400/45"
    >
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-2.5" fill="none">
        <path d="m2.5 6.2 2.2 2.2 4.8-4.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </a>
  )
}

export function LandingPage() {
  useDocumentTitle('English Auction — HassanNFT Lot 0')

  const auction = useAuctionState()
  const nftState = useNftCollection(auction.seller)
  const nft = useNftMetadata(nftState.tokenUri)

  const startingBid = auction.startingBid !== undefined ? formatEthWithSymbol(auction.startingBid) : '—'
  const currentBid =
    auction.hasBids && auction.highestBid !== undefined ? formatEthWithSymbol(auction.highestBid) : null
  const endsAt =
    auction.endAt !== undefined && auction.endAt > 0n ? formatUtcDateTime(auction.endAt) : 'Set when bidding opens'
  const status = auction.status
  const copy = status ? statusCopy[status] : 'Reading the auction directly from Ethereum Sepolia.'
  const ownerLabel = custodyLabel({
    owner: nftState.owner,
    seller: auction.seller,
    auction: appConfig.auctionAddress,
    highestBidder: auction.highestBidder,
    started: auction.started,
    ended: auction.ended,
  })

  return (
    <div>
      <section aria-labelledby="hero-title" className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-[var(--page-gutter)] pb-16 pt-12 sm:pt-16 lg:pb-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={status} />
                <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-cream-500">
                  Ethereum Sepolia · Single-lot sale
                </span>
              </div>

              <h1
                id="hero-title"
                className="mt-7 max-w-[15ch] font-display text-[2.85rem] leading-[1.02] tracking-[-0.04em] text-cream-50 sm:text-6xl lg:text-[4.25rem]"
              >
                The gavel falls <span className="italic text-gradient-gold">once</span>.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-cream-300">{copy}</p>
              <p className="mt-4 max-w-xl text-sm leading-6 text-cream-500">
                One auction per deployment. HassanNFT token #0 is the only lot; the contract holds custody and enforces
                every rule without an admin.
              </p>

              <dl className="mt-9 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 border-y border-cream-100/[0.08] py-6">
                <div>
                  <dt className="eyebrow text-cream-500">Starting bid</dt>
                  <dd className="numeric mt-1.5 text-lg text-cream-50">{startingBid}</dd>
                </div>
                <div>
                  <dt className="eyebrow text-cream-500">Current bid</dt>
                  <dd className="numeric mt-1.5 text-lg text-cream-50">
                    {currentBid ?? (
                      <span className="text-cream-400">{status === 'settled' ? 'No bids' : 'No bids yet'}</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow text-cream-500">Bidding closes</dt>
                  <dd className="numeric mt-1.5 text-sm leading-6 text-cream-200">{endsAt}</dd>
                </div>
                <div>
                  <dt className="eyebrow text-cream-500">Time remaining</dt>
                  <dd className="mt-1.5 text-sm leading-6 text-cream-200">
                    {status === 'live' && auction.remainingSeconds !== undefined ? (
                      <Countdown compact remainingSeconds={auction.remainingSeconds} />
                    ) : status === 'awaiting-settlement' ? (
                      'Clock elapsed'
                    ) : status === 'settled' ? (
                      'Auction closed'
                    ) : (
                      'Not started'
                    )}
                  </dd>
                </div>
              </dl>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/auction" className="focus-ring inline-flex h-13 items-center gap-2 rounded-full border border-champagne-200/60 bg-gradient-to-b from-champagne-200 to-champagne-400 px-6 text-[0.9375rem] font-semibold text-ink-950 shadow-[0_16px_40px_-20px_rgba(232,203,152,0.75)] transition-all duration-200 hover:from-champagne-100 hover:to-champagne-300">
                  {status === 'settled' ? 'View the result' : 'Enter the saleroom'} <ArrowIcon />
                </Link>
                <a
                  href={links.auctionEtherscan}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="focus-ring inline-flex h-13 items-center gap-2 rounded-full border border-cream-100/15 bg-cream-100/[0.045] px-6 text-[0.9375rem] font-semibold text-cream-100 transition-colors hover:border-cream-100/25 hover:bg-cream-100/[0.08]"
                >
                  Read the verified source <ExternalIcon />
                </a>
              </div>

              <p className="mt-5 text-xs leading-5 text-cream-500">
                This page is read-only. Wallet signatures only ever happen inside the saleroom, in your own injected
                wallet.
              </p>
            </div>

            <div className="relative mx-auto w-full max-w-[34rem]">
              <div
                aria-hidden="true"
                className="absolute -inset-8 rounded-[3rem] bg-[radial-gradient(60%_60%_at_60%_30%,rgba(232,203,152,0.16),transparent_70%)] blur-2xl"
              />
              <div className="panel panel-gold relative rounded-[2rem] p-2.5 sm:p-3">
                <NftArtwork
                  name={nft.metadata?.name}
                  tokenId={auction.nftId ?? appConfig.nftId}
                  imageSources={nft.imageSources}
                  isLoading={nft.isLoading}
                  priority
                />
                <div className="flex items-center justify-between gap-4 px-3 py-4">
                  <div>
                    <p className="eyebrow text-cream-500">Custody</p>
                    <p className="mt-1 text-sm leading-6 text-cream-200">{ownerLabel}</p>
                  </div>
                  <span className="numeric shrink-0 rounded-full border border-champagne-300/20 bg-champagne-300/[0.06] px-3 py-1.5 text-xs text-champagne-200">
                    Lot #{auction.nftId?.toString() ?? appConfig.nftId.toString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Live auction tape" className="border-y border-cream-100/[0.08] bg-ink-950/35">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-5 px-[var(--page-gutter)] py-6 md:grid-cols-4">
          <div>
            <dt className="eyebrow text-cream-500">Status</dt>
            <dd className="mt-2">
              <StatusBadge status={status} />
            </dd>
          </div>
          <div>
            <dt className="eyebrow text-cream-500">Winning bid</dt>
            <dd className="numeric mt-2 text-sm leading-6 text-cream-100">
              {currentBid ?? <span className="text-cream-400">None yet</span>}
              {auction.hasBids && auction.highestBidder ? (
                <span className="ml-2 text-cream-500">{formatAddress(auction.highestBidder)}</span>
              ) : null}
            </dd>
          </div>
          <div>
            <dt className="eyebrow text-cream-500">Minimum next bid</dt>
            <dd className="numeric mt-2 text-sm leading-6 text-cream-100">
              {status === 'live' && auction.highestBid !== undefined
                ? `${formatEthWithSymbol(auction.highestBid)} + 1 wei`
                : status === 'not-started'
                  ? 'Opens above the starting bid'
                  : 'Bidding closed'}
            </dd>
          </div>
          <div>
            <dt className="eyebrow text-cream-500">Settlement</dt>
            <dd className="mt-2 text-sm leading-6 text-cream-100">
              {status === 'awaiting-settlement' ? 'Anyone can call end()' : status === 'settled' ? 'Complete' : 'By anyone after endAt'}
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="lot-heading" className="mx-auto max-w-7xl px-[var(--page-gutter)] py-20 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16">
          <div className="order-2 mx-auto w-full max-w-md lg:order-1">
            <NftArtwork
              name={nft.metadata?.name}
              tokenId={auction.nftId ?? appConfig.nftId}
              imageSources={nft.imageSources}
              isLoading={nft.isLoading}
            />
          </div>

          <div className="order-1 lg:order-2">
            <SectionHeading
              eyebrow="The lot"
              title={
                <>
                  HassanNFT <span className="italic text-champagne-300">#0</span>
                </>
              }
              description={
                nft.metadata?.description ??
                'A single ERC-721 token, minted on Sepolia and assigned to this auction by its owner.'
              }
            />

            {nft.metadata?.attributes.length ? (
              <ul className="mt-7 flex flex-wrap gap-2" aria-label="NFT attributes">
                {nft.metadata.attributes.map((attribute) => (
                  <li
                    key={`${attribute.traitType}-${attribute.value}`}
                    className="rounded-full border border-cream-100/12 bg-cream-100/[0.04] px-3 py-1.5 text-xs text-cream-300"
                  >
                    <span className="text-cream-500">{attribute.traitType}:</span>{' '}
                    <span className="font-medium text-cream-100">{attribute.value}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            <dl className="mt-8 grid gap-x-8 gap-y-5 border-t border-cream-100/[0.08] pt-7 sm:grid-cols-2">
              <div>
                <dt className="eyebrow text-cream-500">NFT contract</dt>
                <dd className="mt-2 text-sm text-cream-200">
                  <AddressLink
                    address={appConfig.nftAddress}
                    href={links.nftEtherscan}
                    label={`${nftState.symbol ?? 'HNFT'} · ${formatAddress(appConfig.nftAddress)}`}
                  />
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-cream-500">Token id</dt>
                <dd className="numeric mt-2 text-sm text-cream-200">#{appConfig.nftId.toString()}</dd>
              </div>
              <div>
                <dt className="eyebrow text-cream-500">Current owner</dt>
                <dd className="mt-2 text-sm text-cream-200">{ownerLabel}</dd>
              </div>
              <div>
                <dt className="eyebrow text-cream-500">Metadata</dt>
                <dd className="mt-2 text-sm text-cream-200">
                  {nft.source === 'ipfs' ? (
                    <a
                      href={nft.resolvedFrom ?? links.nftEtherscan}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="link-underline inline-flex items-center gap-1.5"
                    >
                      IPFS document <ExternalIcon />
                    </a>
                  ) : nft.source === 'on-chain' ? (
                    'Stored on-chain'
                  ) : (
                    'Unavailable'
                  )}
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={nft.metadata?.externalUrl ?? links.nftProject}
                target="_blank"
                rel="noreferrer noopener"
                className="focus-ring inline-flex items-center gap-2 rounded-full border border-cream-100/15 px-4 py-2 text-sm font-semibold text-cream-100 transition-colors hover:border-cream-100/25 hover:bg-cream-100/[0.05]"
              >
                {nft.metadata?.externalUrl ? "Creator's page" : 'NFT project repository'} <ExternalIcon />
              </a>
              <a
                href={links.auctionEtherscan}
                target="_blank"
                rel="noreferrer noopener"
                className="focus-ring inline-flex items-center gap-2 rounded-full border border-cream-100/15 px-4 py-2 text-sm font-semibold text-cream-100 transition-colors hover:border-cream-100/25 hover:bg-cream-100/[0.05]"
              >
                Auction contract <ExternalIcon />
              </a>
            </div>

            {nft.metadataError ? (
              <p className="mt-5 text-xs leading-5 text-cream-500">
                The metadata gateway did not answer; the designed fallback identifies the lot without inventing any
                artwork.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section aria-labelledby="mechanics-heading" className="mx-auto max-w-7xl px-[var(--page-gutter)] pb-20 lg:pb-28">
        <SectionHeading
          eyebrow="Mechanics"
          title="Four steps, no house advantage"
          description="Every rule below is enforced by the deployed contract. There is no admin, no pause switch and no way to cancel a started auction."
        />

        <ol className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: 'Approve, then start',
              body: 'Only the seller can start. The NFT is pulled into the contract and endAt is fixed at block.timestamp + 7 days. Starting cannot be undone.',
            },
            {
              title: 'Outbid the leader',
              body: 'A bid must send strictly more than the current highest bid — one wei is enough. The 0.01 ETH shortcut is a convenience, not a contract rule.',
            },
            {
              title: 'Withdraw when outbid',
              body: 'Outbid funds are credited to bids[address]. Call withdraw() to collect them. The current highest bid is not withdrawable.',
            },
            {
              title: 'Settle after the clock',
              body: 'Anyone may call end() once block.timestamp reaches endAt. The winner receives the NFT, the seller receives the bid, or the NFT returns to the seller if there were no bids.',
            },
          ].map((step, index) => (
            <li key={step.title} className="panel rounded-xl p-6">
              <span aria-hidden="true" className="numeric font-display text-3xl italic text-champagne-400/60">
                0{index + 1}
              </span>
              <h3 className="mt-5 font-display text-xl text-cream-50">{step.title}</h3>
              <p className="mt-3 text-sm leading-6 text-cream-400">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="rules-heading" className="mx-auto max-w-7xl px-[var(--page-gutter)] pb-20 lg:pb-28">
        <div className="panel rounded-2xl p-6 sm:p-9">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="eyebrow text-champagne-400/80">Exact contract rules</p>
              <h2 id="rules-heading" className="mt-3 font-display text-3xl tracking-[-0.03em] text-cream-50">
                What the bytecode will accept
              </h2>
              <p className="mt-4 text-sm leading-6 text-cream-400">
                The interface never guesses. These are the checks performed by{' '}
                <span className="font-mono text-[0.8125rem] text-cream-200">EnglishAuction.sol</span>.
              </p>

              <div className="mt-7 space-y-3 rounded-xl border border-cream-100/10 bg-ink-950/45 p-5 font-mono text-[0.75rem] leading-6 text-cream-300">
                <p>
                  <span className="text-coral-300">require</span>(msg.value &gt; highestBid)
                </p>
                <p>
                  <span className="text-coral-300">require</span>(block.timestamp &lt; endAt)
                </p>
                <p>
                  <span className="text-coral-300">require</span>(block.timestamp &gt;= endAt)
                </p>
                <p>
                  <span className="text-coral-300">require</span>(!ended)
                </p>
              </div>
            </div>

            <ul className="grid content-start gap-3 sm:grid-cols-2">
              <Rule>
                Minimum next bid is <strong className="text-cream-100">highest bid + 1 wei</strong>. The starting bid
                itself is not a valid first bid.
              </Rule>
              <Rule>
                Quick bid adds <strong className="text-cream-100">0.01 ETH</strong> using parseEther units.
              </Rule>
              <Rule>
                When outbid, the previous highest bid is credited to{' '}
                <span className="font-mono text-[0.8125rem] text-cream-100">bids[previousBidder]</span>.
              </Rule>
              <Rule>
                <span className="font-mono text-[0.8125rem] text-cream-100">withdraw()</span> pays only your accrued
                balance and resets it to zero before sending.
              </Rule>
              <Rule>
                A zero balance is still a valid withdraw and emits{' '}
                <span className="font-mono text-[0.8125rem] text-cream-100">Withdraw(address, 0)</span>.
              </Rule>
              <Rule>
                If no one bids, <span className="font-mono text-[0.8125rem] text-cream-100">end()</span> returns the
                NFT to the seller and emits End with the zero address.
              </Rule>
              <Rule>The auction lasts seven days from start; there is no extension and no buyout.</Rule>
              <Rule>There is exactly one auction per deployment. A new auction needs a new contract.</Rule>
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="provenance-heading" className="mx-auto max-w-7xl px-[var(--page-gutter)] pb-8">
        <div className="grid gap-8 rounded-2xl border border-champagne-300/20 bg-[linear-gradient(120deg,rgba(232,203,152,0.08),rgba(13,11,8,0.2))] p-6 sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <h2 id="provenance-heading" className="font-display text-2xl text-cream-50">
              Provenance you can check
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-cream-400">
              The auction contract source is verified on Etherscan, Blockscout and Sourcify. The NFT contract is linked
              but its source is not verified, so no verification badge is shown for it.
            </p>
            <p className="mt-4 text-xs text-cream-500">
              Auction {formatAddress(appConfig.auctionAddress, 6)} · deployed in block{' '}
              {appConfig.deployBlock.toString()}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            <VerifiedPill href={links.auctionEtherscan}>Etherscan</VerifiedPill>
            <VerifiedPill href={links.auctionBlockscout}>Blockscout</VerifiedPill>
            <VerifiedPill href={links.sourcifyAuction}>Sourcify</VerifiedPill>
            <a
              href={links.deployTx}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 rounded-full border border-cream-100/15 px-2.5 py-1 text-[0.6875rem] font-semibold text-cream-300 transition-colors hover:border-cream-100/30 hover:text-cream-100"
            >
              Deployment tx <ExternalIcon />
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-[var(--page-gutter)] pb-4 pt-16">
        <div className="flex flex-col items-start justify-between gap-6 border-t border-cream-100/[0.08] pt-10 sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow text-champagne-400/80">Take your seat</p>
            <p className="mt-2 font-display text-2xl text-cream-50">The saleroom holds the live bid panel.</p>
          </div>
          <Link to="/auction" className="focus-ring inline-flex h-12 items-center gap-2 rounded-full border border-champagne-200/60 bg-gradient-to-b from-champagne-200 to-champagne-400 px-6 text-sm font-semibold text-ink-950">
            {status === 'settled' ? 'See the settlement' : 'Bid or watch'} <ArrowIcon />
          </Link>
        </div>
        <p className="mt-6 max-w-xl text-xs leading-5 text-cream-500">
          Contract values are read from {new URL(appConfig.rpcUrl).host}. No analytics, no cookies, no private keys.
        </p>
      </section>
    </div>
  )
}
