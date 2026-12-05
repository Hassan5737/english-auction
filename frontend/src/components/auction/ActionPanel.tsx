import type { AuctionState, useNftCollection } from '../../hooks/useAuction'
import { addressesEqual } from '../../lib/auctionDisplay'
import { formatAddress, formatEthWithSymbol } from '../../lib/format'
import { useWallet } from '../../wallet/context'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { StartAction } from './actions/StartAction'
import { BidForm } from './actions/BidForm'
import { SettleAction } from './actions/SettleAction'
import { WithdrawAction } from './actions/WithdrawAction'

const statusGuidance = {
  'not-started': {
    title: 'Waiting for the seller',
    body: 'The clock has not started. The seller must approve the auction contract and call start(); until then there is nothing to bid on. Starting is irreversible.',
  },
  live: {
    title: 'Bidding is open',
    body: 'Connect the wallet that will sign the bid. Every bid must be strictly higher than the current highest — one wei is enough. Outbid funds become withdrawable; the current highest bid cannot be withdrawn.',
  },
  'awaiting-settlement': {
    title: 'The clock has run out',
    body: 'Bidding is closed. Connect a wallet to settle the auction. end() is permissionless, so any address can finish the sale after endAt.',
  },
  settled: {
    title: 'The gavel has fallen',
    body: 'The auction is settled. Connect a wallet to check whether any outbid funds remain withdrawable for your address.',
  },
} as const

export function ActionPanel({
  auction,
  nftState,
}: {
  auction: AuctionState
  nftState: ReturnType<typeof useNftCollection>
}) {
  const {
    address,
    isConnected,
    isWrongNetwork,
    chainName,
    connect,
    switchToSepolia,
    isConnecting,
    isSwitching,
    connectError,
    switchError,
    clearErrors,
  } = useWallet()

  const status = auction.status
  const guidance = status ? statusGuidance[status] : null

  const role = !isConnected
    ? null
    : addressesEqual(address, auction.seller)
      ? 'Seller'
      : auction.hasBids && addressesEqual(address, auction.highestBidder)
        ? status === 'settled'
          ? 'Winner'
          : 'Leading'
        : 'Connected'

  return (
    <Card accent>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow text-champagne-300/80">Your position</p>
          <h2 className="mt-2 font-display text-xl text-cream-50">Bid, withdraw, settle</h2>
        </div>
        <Badge tone={role === 'Leading' || role === 'Winner' ? 'sage' : role === 'Seller' ? 'gold' : 'neutral'}>
          {isWrongNetwork ? 'Wrong network' : role ?? 'Read-only'}
        </Badge>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-y border-cream-100/[0.08] py-3 text-xs text-cream-500">
        {isConnected && address ? (
          <>
            <span className="inline-flex items-center gap-1.5 text-cream-300">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-sage-300" />
              <span className="numeric">{formatAddress(address)}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>{isWrongNetwork ? `Connected to ${chainName ?? 'another network'}` : 'Ethereum Sepolia'}</span>
          </>
        ) : (
          <span>Reading the auction without a wallet. Connect only when you want to sign.</span>
        )}
      </div>

      {!isConnected ? (
        <div className="mt-5">
          <p className="text-sm font-medium text-cream-100">{guidance?.title ?? 'Reading auction state'}</p>
          <p className="mt-1.5 text-xs leading-5 text-cream-400">{guidance?.body}</p>
          <Button
            className="mt-4 w-full"
            onClick={() => {
              clearErrors()
              connect()
            }}
            disabled={isConnecting}
          >
            {isConnecting
              ? 'Connecting…'
              : status === 'not-started'
                ? 'Connect wallet to start'
                : status === 'live'
                  ? 'Connect wallet to bid'
                  : status === 'awaiting-settlement'
                    ? 'Connect wallet to settle'
                    : status === 'settled'
                      ? 'Connect wallet to withdraw'
                      : 'Connect wallet'}
          </Button>
          <p className="mt-2 text-center text-[0.6875rem] leading-5 text-cream-500">
            The connection is injected and self-custodial. This site never sees a private key.
          </p>
          {connectError ? (
            <p role="alert" className="mt-3 rounded-lg border border-coral-400/30 bg-coral-500/[0.08] px-3 py-2.5 text-xs leading-5 text-coral-100">
              {connectError}
            </p>
          ) : null}
        </div>
      ) : isWrongNetwork ? (
        <div className="mt-5">
          <p className="text-sm font-medium text-cream-100">Switch to Ethereum Sepolia</p>
          <p className="mt-1.5 text-xs leading-5 text-cream-400">
            The wallet is on {chainName ?? 'another network'}. This deployment only exists on Sepolia, so every write is
            blocked until the network matches.
          </p>
          <Button
            variant="danger"
            className="mt-4 w-full"
            onClick={() => {
              clearErrors()
              switchToSepolia()
            }}
            disabled={isSwitching}
          >
            {isSwitching ? 'Switching…' : 'Switch to Sepolia'}
          </Button>
          {switchError ? (
            <p role="alert" className="mt-3 rounded-lg border border-coral-400/30 bg-coral-500/[0.08] px-3 py-2.5 text-xs leading-5 text-coral-100">
              {switchError}
            </p>
          ) : null}
        </div>
      ) : status === 'not-started' ? (
        <div className="mt-5">
          <StartAction auction={auction} nftState={nftState} />
        </div>
      ) : status === 'live' ? (
        <div className="mt-5 space-y-4">
          <BidForm auction={auction} />
          <WithdrawAction />
        </div>
      ) : status === 'awaiting-settlement' ? (
        <div className="mt-5 space-y-4">
          <SettleAction auction={auction} />
          <WithdrawAction />
        </div>
      ) : status === 'settled' ? (
        <div className="mt-5 space-y-4">
          <div className="rounded-xl border border-sage-400/25 bg-sage-400/[0.06] p-4">
            <p className="text-sm font-medium text-sage-200">
              {auction.hasBids
                ? `Won by ${auction.highestBidder ? formatAddress(auction.highestBidder) : 'the leader'}`
                : 'No bids — the NFT returned to the seller'}
            </p>
            <p className="mt-1.5 text-xs leading-5 text-cream-300">
              {auction.hasBids && auction.highestBid !== undefined
                ? `Winning bid: ${formatEthWithSymbol(auction.highestBid, 18)}.`
                : 'No ETH changed hands at settlement.'}{' '}
              Outbid funds remain withdrawable by their owners.
            </p>
          </div>
          <WithdrawAction />
        </div>
      ) : (
        <div className="mt-5 space-y-3" aria-hidden="true">
          <div className="skeleton h-4 w-2/3" />
          <div className="skeleton h-11 w-full" />
          <div className="skeleton h-4 w-1/2" />
        </div>
      )}
    </Card>
  )
}
