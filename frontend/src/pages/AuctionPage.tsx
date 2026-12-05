import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useAuctionState, useNftCollection } from '../hooks/useAuction'
import { useNftMetadata } from '../lib/nft'
import { useAuctionEvents } from '../hooks/useAuctionEvents'
import { appConfig } from '../config'
import { links } from '../lib/links'
import {
  formatAddress,
  formatEthWithSymbol,
  formatUtcDateTime,
} from '../lib/format'
import { custodyLabel } from '../lib/auctionDisplay'
import { ZERO_ADDRESS } from '../lib/auction'
import { AddressLink } from '../components/ui/AddressLink'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { ArrowIcon, ExternalIcon } from '../components/ui/Button'
import { AuctionTimeline } from '../components/auction/AuctionTimeline'
import { Countdown } from '../components/auction/Countdown'
import { NftArtwork } from '../components/auction/NftArtwork'
import { StatusBadge } from '../components/auction/StatusBadge'

function CheckIcon({ state }: { state: 'done' | 'pending' | 'blocked' }) {
  if (state === 'done') {
    return (
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-sage-400/35 bg-sage-400/10 text-sage-300">
        <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3" fill="none">
          <path d="m2.5 6.2 2.2 2.2 4.8-4.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    )
  }
  if (state === 'blocked') {
    return (
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-coral-400/35 bg-coral-400/10 text-coral-300">
        <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3" fill="none">
          <path d="m3 3 6 6M9 3 3 9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </span>
    )
  }
  return (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-cream-100/15 bg-cream-100/[0.04] text-cream-500">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
    </span>
  )
}

function ChecklistRow({
  state,
  title,
  children,
}: {
  state: 'done' | 'pending' | 'blocked'
  title: string
  children: ReactNode
}) {
  return (
    <li className="flex gap-3">
      <CheckIcon state={state} />
      <div className="min-w-0">
        <p className="text-sm font-medium text-cream-100">{title}</p>
        <div className="mt-1 text-xs leading-5 text-cream-400">{children}</div>
      </div>
    </li>
  )
}

export function AuctionPage() {
  useDocumentTitle('The saleroom — English Auction')

  const auction = useAuctionState()
  const nftState = useNftCollection(auction.seller)
  const nft = useNftMetadata(nftState.tokenUri)
  const eventState = useAuctionEvents()

  const status = auction.status
  const ownerLabel = custodyLabel({
    owner: nftState.owner,
    seller: auction.seller,
    auction: appConfig.auctionAddress,
    highestBidder: auction.highestBidder,
    started: auction.started,
    ended: auction.ended,
  })

  const highestBidText =
    auction.hasBids && auction.highestBid !== undefined ? formatEthWithSymbol(auction.highestBid) : null
  const startingBidText = auction.startingBid !== undefined ? formatEthWithSymbol(auction.startingBid) : '—'
  const quickBidText =
    auction.quickBid !== undefined ? formatEthWithSymbol(auction.quickBid) : '—'
  const endAtText = auction.endAt !== undefined && auction.endAt > 0n ? formatUtcDateTime(auction.endAt) : null
  const startEvent = eventState.events.find((event) => event.type === 'Start')
  const startAtText = startEvent?.timestamp ? formatUtcDateTime(startEvent.timestamp) : null

  const ownerIsSeller = Boolean(
    nftState.owner && auction.seller && nftState.owner.toLowerCase() === auction.seller.toLowerCase(),
  )
  const ownerInEscrow = Boolean(
    nftState.owner && nftState.owner.toLowerCase() === appConfig.auctionAddress.toLowerCase(),
  )

  return (
    <div className="mx-auto max-w-7xl px-[var(--page-gutter)] pb-20 pt-10 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="eyebrow text-champagne-400/80">Saleroom · Lot #{appConfig.nftId.toString()}</span>
            <StatusBadge status={status} />
          </div>
          <h1 className="mt-4 font-display text-4xl tracking-[-0.035em] text-cream-50 sm:text-5xl">
            {nft.metadata?.name ?? 'HassanNFT'} <span className="italic text-champagne-300">#{appConfig.nftId.toString()}</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-cream-400">
            {auction.isError
              ? 'The public RPC did not answer. Nothing on chain has changed; retry to read the latest state.'
              : 'Every figure on this page is read directly from the EnglishAuction contract on Ethereum Sepolia.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/activity"
            className="focus-ring inline-flex h-10 items-center gap-2 rounded-full border border-cream-100/15 px-4 text-sm font-semibold text-cream-100 transition-colors hover:border-cream-100/25 hover:bg-cream-100/[0.05]"
          >
            Activity <ArrowIcon />
          </Link>
          <a
            href={links.auctionEtherscan}
            target="_blank"
            rel="noreferrer noopener"
            className="focus-ring inline-flex h-10 items-center gap-2 rounded-full border border-cream-100/15 px-4 text-sm font-semibold text-cream-100 transition-colors hover:border-cream-100/25 hover:bg-cream-100/[0.05]"
          >
            Contract <ExternalIcon />
          </a>
        </div>
      </div>

      <div className="mt-8 border-y border-cream-100/[0.08] py-5">
        <AuctionTimeline status={status} />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-12">
        <div className="space-y-8">
          <NftArtwork
            name={nft.metadata?.name}
            tokenId={auction.nftId ?? appConfig.nftId}
            imageSources={nft.imageSources}
            isLoading={nft.isLoading}
            priority
          />

          <Card>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-cream-500">The lot</p>
                <h2 className="mt-2 font-display text-2xl text-cream-50">
                  {nft.metadata?.name ?? 'HassanNFT'} <span className="text-cream-400">· #{appConfig.nftId.toString()}</span>
                </h2>
              </div>
              <Badge tone="gold">Single lot</Badge>
            </div>

            <p className="mt-4 text-sm leading-6 text-cream-300">
              {nft.metadata?.description ??
                'A single ERC-721 token assigned to this auction. The on-chain owner below is authoritative.'}
            </p>

            {nft.metadata?.attributes.length ? (
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="NFT attributes">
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

            <dl className="mt-6 grid gap-x-8 gap-y-5 border-t border-cream-100/[0.08] pt-6 sm:grid-cols-2">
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
                <dd className="mt-2 text-sm text-cream-200">
                  {ownerLabel}
                  {nftState.owner ? (
                    <>
                      {' '}
                      <span className="text-cream-500">({formatAddress(nftState.owner)})</span>
                    </>
                  ) : null}
                </dd>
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

            {nft.metadataError ? (
              <p className="mt-5 text-xs leading-5 text-cream-500">
                Metadata could not be loaded from any gateway. The designed fallback is shown rather than invented
                artwork.
              </p>
            ) : null}
          </Card>

          <Card quiet>
            <h2 className="font-display text-xl text-cream-50">Custody & provenance</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-cream-100/[0.07] pb-4">
                <dt className="text-cream-500">Auction contract</dt>
                <dd>
                  <AddressLink
                    address={appConfig.auctionAddress}
                    href={links.auctionEtherscan}
                    label={formatAddress(appConfig.auctionAddress, 6)}
                    className="text-cream-200"
                  />
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-cream-100/[0.07] pb-4">
                <dt className="text-cream-500">Seller</dt>
                <dd>
                  {auction.seller ? (
                    <AddressLink
                      address={auction.seller}
                      href={links.etherscanAddress(auction.seller)}
                      label={formatAddress(auction.seller)}
                      className="text-cream-200"
                    />
                  ) : (
                    '—'
                  )}
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-cream-100/[0.07] pb-4">
                <dt className="text-cream-500">Deployment block</dt>
                <dd className="numeric text-cream-200">{appConfig.deployBlock.toString()}</dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <dt className="text-cream-500">Verification</dt>
                <dd className="flex flex-wrap gap-1.5">
                  <a className="link-underline text-sage-300" href={links.auctionEtherscan} target="_blank" rel="noreferrer noopener">Etherscan</a>
                  <span className="text-cream-600">·</span>
                  <a className="link-underline text-sage-300" href={links.auctionBlockscout} target="_blank" rel="noreferrer noopener">Blockscout</a>
                  <span className="text-cream-600">·</span>
                  <a className="link-underline text-sage-300" href={links.sourcifyAuction} target="_blank" rel="noreferrer noopener">Sourcify</a>
                </dd>
              </div>
            </dl>
            <p className="mt-5 text-xs leading-5 text-cream-500">
              The HassanNFT contract is read through <span className="font-mono">erc721Abi</span> but its source is not
              verified, so it carries no verification badge.
            </p>
          </Card>
        </div>

        <div className="space-y-6">
          <Card accent className="overflow-hidden">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-champagne-300/80">
                  {status === 'settled' ? 'Winning bid' : status === 'live' ? 'Current highest bid' : 'Current bid'}
                </p>
                <p className="numeric mt-3 font-display text-5xl leading-none tracking-[-0.04em] text-cream-50 sm:text-6xl">
                  {highestBidText ?? '—'}
                </p>
                <p className="mt-3 text-sm text-cream-400">
                  {auction.hasBids && auction.highestBidder ? (
                    <>
                      Held by{' '}
                      <AddressLink
                        address={auction.highestBidder}
                        href={links.etherscanAddress(auction.highestBidder)}
                        label={formatAddress(auction.highestBidder)}
                        className="text-cream-200"
                      />
                    </>
                  ) : (
                    <>
                      No bids{auction.ended ? '' : ' yet'}. Starting bid {startingBidText}.
                    </>
                  )}
                </p>
              </div>
              <StatusBadge status={status} />
            </div>

            <div className="mt-7">
              {status === 'live' ? (
                <>
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="eyebrow text-cream-500">Time remaining</h2>
                    <span className="text-xs text-cream-500">{endAtText ? `Ends ${endAtText}` : null}</span>
                  </div>
                  <Countdown remainingSeconds={auction.remainingSeconds} className="mt-3" />
                </>
              ) : status === 'not-started' ? (
                <div className="rounded-xl border border-cream-100/10 bg-ink-950/35 p-4">
                  <p className="text-sm leading-6 text-cream-200">
                    The clock has not started. The seller must approve the auction contract and call start(); the
                    seven-day window is fixed at that moment and cannot be undone.
                  </p>
                  <p className="mt-3 text-xs leading-5 text-cream-500">
                    Starting bid: <span className="numeric text-cream-300">{startingBidText}</span>. The first bid must
                    exceed it.
                  </p>
                </div>
              ) : status === 'awaiting-settlement' ? (
                <div className="rounded-xl border border-champagne-300/25 bg-champagne-300/[0.06] p-4">
                  <p className="text-sm leading-6 text-cream-100">
                    Bidding closed{endAtText ? ` on ${endAtText}` : ''}. The contract is ready to settle — anyone can
                    call end().
                  </p>
                  <p className="mt-2 text-xs leading-5 text-cream-400">
                    Settlement sends the NFT to the winning bidder and the winning bid to the seller. If there were no
                    bids, the NFT returns to the seller.
                  </p>
                </div>
              ) : status === 'settled' ? (
                <div className="rounded-xl border border-sage-400/25 bg-sage-400/[0.07] p-4">
                  <p className="text-sm leading-6 text-cream-100">
                    Settled{startAtText ? ` after a start on ${startAtText}` : ''}.{' '}
                    {auction.hasBids && auction.highestBidder
                      ? `The lot and the winning bid have been transferred.`
                      : 'There were no bids, so the NFT returned to the seller.'}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-cream-400">
                    Winner: {auction.highestBidder && auction.highestBidder !== ZERO_ADDRESS
                      ? formatAddress(auction.highestBidder)
                      : 'none (no bids)'}
                    {' · '}
                    Winning amount: {highestBidText ?? '—'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3" aria-hidden="true">
                  <div className="skeleton h-4 w-2/3" />
                  <div className="skeleton h-16 w-full" />
                  <div className="skeleton h-4 w-1/2" />
                </div>
              )}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-cream-100/[0.08] pt-5">
              <div>
                <p className="eyebrow text-cream-500">Minimum next bid</p>
                <p className="numeric mt-1.5 text-sm text-cream-100">
                  {status === 'live' && auction.highestBid !== undefined
                    ? `${formatEthWithSymbol(auction.highestBid)} + 1 wei`
                    : status === 'not-started'
                      ? `Above ${startingBidText}`
                      : 'Closed'}
                </p>
              </div>
              <div>
                <p className="eyebrow text-cream-500">Quick bid</p>
                <p className="numeric mt-1.5 text-sm text-cream-100">
                  {status === 'live' ? quickBidText : '—'}
                </p>
                <p className="mt-1 text-[0.65rem] leading-4 text-cream-500">Adds exactly 0.01 ETH</p>
              </div>
            </div>

            <p className="mt-5 text-xs leading-5 text-cream-500">
              Every bid must strictly exceed the current highest by at least 1 wei. Outbid funds become withdrawable;
              the current highest bid cannot be withdrawn.
            </p>
          </Card>

          {status === 'not-started' ? (
            <Card>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow text-cream-500">Seller readiness</p>
                  <h2 className="mt-2 font-display text-xl text-cream-50">Before the clock starts</h2>
                </div>
                <Badge tone="neutral">One-way</Badge>
              </div>

              <ul className="mt-5 space-y-4">
                <ChecklistRow state={auction.seller ? 'done' : 'pending'} title="Seller address is set">
                  {auction.seller ? (
                    <AddressLink
                      address={auction.seller}
                      href={links.etherscanAddress(auction.seller)}
                      label={formatAddress(auction.seller)}
                      className="text-cream-300"
                    />
                  ) : (
                    'Reading the contract…'
                  )}
                </ChecklistRow>
                <ChecklistRow
                  state={nftState.owner === undefined ? 'pending' : ownerIsSeller ? 'done' : 'blocked'}
                  title="NFT is in the seller's wallet"
                >
                  {nftState.owner === undefined
                    ? 'Reading ownerOf…'
                    : ownerIsSeller
                      ? 'ownerOf returns the seller address.'
                      : `ownerOf returns ${formatAddress(nftState.owner)}. Start would revert until the NFT is back with the seller.`}
                </ChecklistRow>
                <ChecklistRow
                  state={nftState.approved === undefined ? 'pending' : nftState.isAuctionApproved ? 'done' : 'blocked'}
                  title="Auction may move token #0"
                >
                  {nftState.approved === undefined
                    ? 'Reading approvals…'
                    : nftState.isAuctionApproved
                      ? 'The auction is approved for this token or for all of the seller’s tokens.'
                      : 'No approval yet. The seller must call approve or setApprovalForAll before start().'}
                </ChecklistRow>
                <ChecklistRow state="pending" title="Starting is irreversible">
                  start() transfers the NFT into the contract for the full seven days. There is no cancel function.
                </ChecklistRow>
              </ul>

              <p className="mt-5 rounded-lg border border-cream-100/10 bg-ink-950/35 px-3.5 py-3 text-xs leading-5 text-cream-500">
                Wallet actions arrive with the connected bid panel. The checklist itself is read-only and safe to
                inspect.
              </p>
            </Card>
          ) : (
            <Card>
              <p className="eyebrow text-cream-500">Settlement</p>
              <h2 className="mt-2 font-display text-xl text-cream-50">
                {status === 'settled' ? 'The gavel has fallen' : 'How this ends'}
              </h2>
              {status === 'settled' ? (
                <div className="mt-4 space-y-3 text-sm leading-6 text-cream-300">
                  <p>
                    end() has run. The contract transferred the NFT to{' '}
                    {auction.hasBids && auction.highestBidder ? formatAddress(auction.highestBidder) : 'the seller (no bids)'}{' '}
                    and released the winning bid to the seller.
                  </p>
                  <p className="text-cream-500">
                    Custody now reads: {ownerLabel.toLowerCase()}.
                  </p>
                </div>
              ) : (
                <ol className="mt-4 space-y-4">
                  <li className="flex gap-3">
                    <span aria-hidden="true" className="numeric mt-0.5 font-display text-lg italic text-champagne-400/70">01</span>
                    <p className="text-sm leading-6 text-cream-300">
                      Bidding closes at {endAtText ?? 'endAt'}. No bid is accepted at or after that block timestamp.
                    </p>
                  </li>
                  <li className="flex gap-3">
                    <span aria-hidden="true" className="numeric mt-0.5 font-display text-lg italic text-champagne-400/70">02</span>
                    <p className="text-sm leading-6 text-cream-300">
                      Anyone can call end() once block.timestamp reaches endAt. There is no privileged settler.
                    </p>
                  </li>
                  <li className="flex gap-3">
                    <span aria-hidden="true" className="numeric mt-0.5 font-display text-lg italic text-champagne-400/70">03</span>
                    <p className="text-sm leading-6 text-cream-300">
                      With a winner, the NFT goes to them and the winning bid to the seller. Without bids, the NFT
                      returns to the seller and End records the zero address.
                    </p>
                  </li>
                </ol>
              )}
              <div className="mt-5 flex items-center gap-2 rounded-lg border border-sage-400/20 bg-sage-400/[0.06] px-3.5 py-3 text-xs leading-5 text-sage-200">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-sage-300" />
                {ownerInEscrow ? 'The auction contract currently holds the NFT.' : ownerLabel}
              </div>
            </Card>
          )}

          <Card quiet>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-cream-500">Event history</p>
                <h2 className="mt-2 font-display text-xl text-cream-50">The public record</h2>
              </div>
              <Badge tone="neutral">{eventState.events.length}</Badge>
            </div>
            <p className="mt-3 text-sm leading-6 text-cream-400">
              {eventState.isLoading
                ? 'Reading Start, Bid, Withdraw and End events from the deployment block…'
                : eventState.isError
                  ? 'The event index could not be reached. The auction state above is still read directly from the contract.'
                  : eventState.events.length === 0
                    ? 'No events yet. The first event will be Start when the seller opens bidding.'
                    : `${eventState.events.length} event${eventState.events.length === 1 ? '' : 's'} from the deployment block, newest first on the activity page.`}
            </p>
            <Link
              to="/activity"
              className="focus-ring mt-4 inline-flex items-center gap-2 rounded-full border border-cream-100/15 px-4 py-2 text-sm font-semibold text-cream-100 transition-colors hover:border-cream-100/25 hover:bg-cream-100/[0.05]"
            >
              Open the ledger <ArrowIcon />
            </Link>
          </Card>
        </div>
      </div>
    </div>
  )
}
