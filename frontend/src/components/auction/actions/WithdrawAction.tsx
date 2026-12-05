import { useSimulateContract } from 'wagmi'
import { useAuctionBidBalance } from '../../../hooks/useAuction'
import { useContractWriteFlow } from '../../../hooks/useContractWriteFlow'
import { formatEthWithSymbol } from '../../../lib/format'
import { auctionContract } from '../../../lib/chain'
import { useWallet } from '../../../wallet/context'
import { Button } from '../../ui/Button'
import { ActionFeedback } from './ActionFeedback'

/**
 * The contract credits outbid funds to bids[address]. The current highest bid is
 * never part of that credit, and with zero balance the button stays disabled.
 */
export function WithdrawAction() {
  const { address, isWrongNetwork } = useWallet()
  const balanceRead = useAuctionBidBalance(address)
  const flow = useContractWriteFlow()

  const balance = balanceRead.data
  const canWithdraw = Boolean(address && !isWrongNetwork && balance !== undefined && balance > 0n)

  const simulation = useSimulateContract({
    ...auctionContract,
    functionName: 'withdraw',
    account: address,
    query: { enabled: canWithdraw, retry: false },
  })

  if (!address) return null

  return (
    <div className="rounded-xl border border-cream-100/10 bg-ink-950/30 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow text-cream-500">Withdrawable credit</p>
          <p className="numeric mt-1.5 text-lg text-cream-50">
            {balance === undefined ? <span className="skeleton inline-block h-5 w-24 align-middle" /> : formatEthWithSymbol(balance)}
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          disabled={!canWithdraw || !simulation.data || flow.isBusy}
          onClick={() => {
            if (simulation.data) void flow.run(simulation.data.request, 'Withdrawal')
          }}
        >
          {flow.isBusy ? 'Withdrawing…' : 'Withdraw'}
        </Button>
      </div>
      <p className="mt-2.5 text-[0.6875rem] leading-5 text-cream-500">
        {balance === 0n
          ? 'Nothing withdrawable. The current highest bid is held by the contract and cannot be withdrawn.'
          : 'Outbid funds are credited here. The current highest bid stays locked until settlement.'}
      </p>
      <div className="mt-3">
        <ActionFeedback flow={flow} simulateError={canWithdraw ? simulation.error : undefined} />
      </div>
    </div>
  )
}
