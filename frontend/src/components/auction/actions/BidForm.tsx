import { useState } from 'react'
import { useSimulateContract } from 'wagmi'
import type { AuctionState } from '../../../hooks/useAuction'
import { useContractWriteFlow } from '../../../hooks/useContractWriteFlow'
import { auctionContract } from '../../../lib/chain'
import { tryParseEther } from '../../../lib/auction'
import { addressesEqual } from '../../../lib/auctionDisplay'
import { formatEth, formatEthWithSymbol } from '../../../lib/format'
import { cn } from '../../../lib/cn'
import { useWallet } from '../../../wallet/context'
import { Button } from '../../ui/Button'
import { ActionFeedback } from './ActionFeedback'

type BidPreset = 'minimum' | 'quick' | 'custom'

const presets: { key: BidPreset; label: string; hint: string }[] = [
  { key: 'minimum', label: 'Minimum', hint: 'Highest bid + 1 wei' },
  { key: 'quick', label: 'Quick bid', hint: '+0.01 ETH' },
  { key: 'custom', label: 'Custom', hint: 'Enter an amount' },
]

export function BidForm({ auction }: { auction: AuctionState }) {
  const { address } = useWallet()
  const [preset, setPreset] = useState<BidPreset>('quick')
  const [customValue, setCustomValue] = useState('')
  const flow = useContractWriteFlow()

  const highestBid = auction.highestBid
  const minimum = auction.minimumNextBid
  const quick = auction.quickBid
  const customAmount = tryParseEther(customValue)
  const amount = preset === 'minimum' ? minimum : preset === 'quick' ? quick : customAmount
  const isLive = auction.status === 'live'
  const hasValidAmount = amount !== undefined && highestBid !== undefined && amount > highestBid
  const canSimulate = Boolean(address && isLive && hasValidAmount)

  const simulation = useSimulateContract({
    ...auctionContract,
    functionName: 'bid',
    value: amount ?? 0n,
    account: address,
    query: { enabled: canSimulate, retry: false },
  })

  const isLeader = addressesEqual(address, auction.highestBidder)

  let validation = ''
  if (preset === 'custom' && customValue.trim() && customAmount === undefined) {
    validation = 'Enter a positive ETH amount with at most 18 decimal places.'
  } else if (amount !== undefined && highestBid !== undefined && amount <= highestBid) {
    validation = `The bid must be strictly greater than ${formatEthWithSymbol(highestBid, 18)}.`
  } else if (highestBid === undefined) {
    validation = 'Reading the current highest bid…'
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-cream-100/10 bg-ink-950/35 p-4">
        <div>
          <p className="eyebrow text-cream-500">Current highest</p>
          <p className="numeric mt-1.5 text-sm leading-5 text-cream-100">
            {highestBid === undefined ? 'Reading…' : auction.hasBids ? formatEthWithSymbol(highestBid, 18) : 'No bids yet'}
          </p>
          <p className="mt-0.5 text-[0.65rem] text-cream-500">
            {auction.hasBids ? 'Held by the leader' : `Starting bid ${auction.startingBid !== undefined ? formatEthWithSymbol(auction.startingBid, 18) : '—'}`}
          </p>
        </div>
        <div>
          <p className="eyebrow text-cream-500">Minimum accepted</p>
          <p className="numeric mt-1.5 text-sm leading-5 text-cream-100">
            {minimum !== undefined ? formatEthWithSymbol(minimum, 18) : 'Reading…'}
          </p>
          <p className="mt-0.5 text-[0.65rem] text-cream-500">Strictly greater by at least 1 wei</p>
        </div>
      </div>

      {isLeader ? (
        <p className="mt-3 rounded-lg border border-sage-400/25 bg-sage-400/[0.07] px-3 py-2.5 text-xs leading-5 text-sage-200">
          This wallet holds the highest bid. Raising it again is allowed: the previous amount becomes withdrawable
          credit, while the new highest bid stays locked.
        </p>
      ) : null}

      <fieldset className="mt-5">
        <legend className="eyebrow text-cream-500">Choose an amount</legend>
        <div className="mt-2.5 grid grid-cols-3 gap-2" role="group" aria-label="Bid amount presets">
          {presets.map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={preset === option.key}
              onClick={() => setPreset(option.key)}
              className={cn(
                'focus-ring rounded-lg border px-2.5 py-2.5 text-left transition-colors',
                preset === option.key
                  ? 'border-champagne-300/50 bg-champagne-300/[0.1] text-cream-50'
                  : 'border-cream-100/12 bg-cream-100/[0.03] text-cream-300 hover:border-cream-100/25',
              )}
            >
              <span className="block text-xs font-semibold">{option.label}</span>
              <span className="mt-0.5 block text-[0.65rem] leading-4 text-cream-500">{option.hint}</span>
            </button>
          ))}
        </div>
      </fieldset>

      {preset === 'custom' ? (
        <div className="mt-3">
          <label htmlFor="bid-amount" className="eyebrow text-cream-500">
            Bid amount in ETH
          </label>
          <div className="mt-2 flex items-center rounded-lg border border-cream-100/15 bg-ink-950/50 px-3 focus-within:border-champagne-300/50">
            <input
              id="bid-amount"
              name="bid-amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              spellCheck={false}
              value={customValue}
              onChange={(event) => setCustomValue(event.target.value)}
              placeholder={quick !== undefined ? formatEth(quick) : '0.05'}
              aria-describedby="bid-amount-hint"
              aria-invalid={validation ? true : undefined}
              className="numeric h-11 w-full bg-transparent text-sm text-cream-50 outline-none placeholder:text-cream-600"
            />
            <span className="ml-2 text-xs font-semibold text-cream-500">ETH</span>
          </div>
        </div>
      ) : null}

      <p id="bid-amount-hint" className={cn('mt-2 text-xs leading-5', validation ? 'text-coral-300' : 'text-cream-500')}>
        {validation ||
          (amount !== undefined
            ? `You will send ${formatEthWithSymbol(amount, 18)} with this bid.`
            : 'Choose an amount to continue.')}
      </p>

      <Button
        className="mt-4 w-full"
        size="md"
        disabled={!canSimulate || !simulation.data || flow.isBusy}
        onClick={() => {
          if (simulation.data) void flow.run(simulation.data.request, 'Bid')
        }}
      >
        {flow.isBusy ? 'Sending bid…' : amount !== undefined ? `Place bid · ${formatEthWithSymbol(amount, 18)}` : 'Place bid'}
      </Button>
      <p className="mt-2 text-center text-[0.6875rem] leading-5 text-cream-500">
        Simulation runs first. A bid that would revert never reaches your wallet.
      </p>

      <div className="mt-3">
        <ActionFeedback flow={flow} simulateError={canSimulate ? simulation.error : undefined} />
      </div>
    </div>
  )
}
