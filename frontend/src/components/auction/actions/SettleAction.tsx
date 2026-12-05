import { useSimulateContract } from 'wagmi'
import type { AuctionState } from '../../../hooks/useAuction'
import { useContractWriteFlow } from '../../../hooks/useContractWriteFlow'
import { auctionContract } from '../../../lib/chain'
import { formatEthWithSymbol, formatUtcDateTime } from '../../../lib/format'
import { useWallet } from '../../../wallet/context'
import { Badge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import { ActionFeedback } from './ActionFeedback'

export function SettleAction({ auction }: { auction: AuctionState }) {
  const { address } = useWallet()
  const flow = useContractWriteFlow()
  const canSettle = Boolean(address && auction.status === 'awaiting-settlement')

  const simulation = useSimulateContract({
    ...auctionContract,
    functionName: 'end',
    account: address,
    query: { enabled: canSettle, retry: false },
  })

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow text-cream-500">Settlement</p>
          <h2 className="mt-2 font-display text-xl text-cream-50">The gavel is due</h2>
        </div>
        <Badge tone="gold">Permissionless</Badge>
      </div>

      <p className="mt-3 text-sm leading-6 text-cream-300">
        {auction.endAt !== undefined && auction.endAt > 0n
          ? `Bidding closed at ${formatUtcDateTime(auction.endAt)}.`
          : 'Bidding has closed.'}{' '}
        Anyone can call <span className="font-mono text-[0.8125rem] text-cream-100">end()</span>; there is no privileged
        settler.
      </p>

      <ul className="mt-4 space-y-2.5 rounded-xl border border-cream-100/10 bg-ink-950/35 p-4 text-xs leading-5 text-cream-300">
        <li>
          With a winner: the NFT goes to {auction.highestBidder ? auction.highestBidder.slice(0, 6) : 'the leader'} and
          the winning bid ({auction.highestBid !== undefined ? formatEthWithSymbol(auction.highestBid, 18) : '—'}) goes
          to the seller.
        </li>
        <li>
          Without bids: the NFT returns to the seller and{' '}
          <span className="font-mono text-[0.8125rem]">End</span> records the zero address with the starting bid.
        </li>
        <li>The call reverts with “not ended” until block.timestamp reaches endAt.</li>
      </ul>

      <Button
        className="mt-5 w-full"
        disabled={!canSettle || !simulation.data || flow.isBusy}
        onClick={() => {
          if (simulation.data) void flow.run(simulation.data.request, 'Settlement')
        }}
      >
        {flow.isBusy ? 'Settling…' : 'Settle the auction'}
      </Button>
      <p className="mt-2 text-center text-[0.6875rem] leading-5 text-cream-500">
        Settlement runs only after the simulation succeeds against the latest block.
      </p>

      <div className="mt-3">
        <ActionFeedback flow={flow} simulateError={canSettle ? simulation.error : undefined} />
      </div>
    </div>
  )
}
