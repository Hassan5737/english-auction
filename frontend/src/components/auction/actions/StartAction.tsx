import { useState, type ReactNode } from 'react'
import { useSimulateContract } from 'wagmi'
import { erc721Abi } from 'viem'
import type { AuctionState, useNftCollection } from '../../../hooks/useAuction'
import { useContractWriteFlow } from '../../../hooks/useContractWriteFlow'
import { auctionContract, NFT_ADDRESS, NFT_ID } from '../../../lib/chain'
import { addressesEqual } from '../../../lib/auctionDisplay'
import { formatAddress, formatEthWithSymbol } from '../../../lib/format'
import { useWallet } from '../../../wallet/context'
import { AddressLink } from '../../ui/AddressLink'
import { Badge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import { ConfirmDialog } from '../../ui/ConfirmDialog'
import { links } from '../../../lib/links'
import { ActionFeedback } from './ActionFeedback'

type StepState = 'done' | 'pending' | 'blocked'

function StepMark({ state, step }: { state: StepState; step: number }) {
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
    <span className="numeric flex size-6 shrink-0 items-center justify-center rounded-full border border-cream-100/15 bg-cream-100/[0.04] text-[0.6875rem] font-semibold text-cream-500">
      {step}
    </span>
  )
}

function Step({
  state,
  step,
  title,
  children,
}: {
  state: StepState
  step: number
  title: string
  children: ReactNode
}) {
  return (
    <li className="flex gap-3">
      <StepMark state={state} step={step} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-cream-100">{title}</p>
        <div className="mt-1 text-xs leading-5 text-cream-400">{children}</div>
      </div>
    </li>
  )
}

export function StartAction({
  auction,
  nftState,
}: {
  auction: AuctionState
  nftState: ReturnType<typeof useNftCollection>
}) {
  const { address } = useWallet()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [acknowledged, setAcknowledged] = useState(false)
  const approveFlow = useContractWriteFlow()
  const startFlow = useContractWriteFlow()

  const tokenId = auction.nftId ?? NFT_ID
  const isSeller = addressesEqual(address, auction.seller)
  const ownsNft = addressesEqual(nftState.owner, address)
  const approved = nftState.isAuctionApproved

  const approveSimulation = useSimulateContract({
    address: NFT_ADDRESS,
    abi: erc721Abi,
    functionName: 'approve',
    args: address ? [auctionContract.address, tokenId] : undefined,
    account: address,
    query: { enabled: Boolean(address && isSeller && ownsNft && !approved), retry: false },
  })

  const canStart = Boolean(address && isSeller && !auction.started && approved && ownsNft)
  const startSimulation = useSimulateContract({
    ...auctionContract,
    functionName: 'start',
    account: address,
    query: { enabled: canStart, retry: false },
  })

  const ownershipState: StepState =
    nftState.owner === undefined ? 'pending' : addressesEqual(nftState.owner, auction.seller) ? 'done' : 'blocked'
  const approvalState: StepState = nftState.approved === undefined ? 'pending' : approved ? 'done' : 'blocked'

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow text-cream-500">Seller readiness</p>
          <h2 className="mt-2 font-display text-xl text-cream-50">Before the clock starts</h2>
        </div>
        <Badge tone="neutral">One-way</Badge>
      </div>

      <ul className="mt-5 space-y-4">
        <Step state={auction.seller === undefined ? 'pending' : isSeller ? 'done' : 'blocked'} step={1} title="Wallet is the seller">
          {auction.seller === undefined ? (
            'Reading the seller from the contract…'
          ) : isSeller ? (
            'This wallet is the seller recorded by the contract.'
          ) : (
            <>
              Only{' '}
              <AddressLink
                address={auction.seller}
                href={links.etherscanAddress(auction.seller)}
                label={formatAddress(auction.seller)}
                className="text-cream-300"
              />{' '}
              can call start(). This wallet can still inspect every step.
            </>
          )}
        </Step>

        <Step state={ownershipState} step={2} title="NFT is in the seller's wallet">
          {nftState.owner === undefined
            ? 'Reading ownerOf…'
            : ownershipState === 'done'
              ? `ownerOf(${tokenId.toString()}) returns the seller address.`
              : `ownerOf returns ${formatAddress(nftState.owner)}. start() would revert until the NFT is back with the seller.`}
        </Step>

        <Step state={approvalState} step={3} title="Auction may move token #0">
          {nftState.approved === undefined
            ? 'Reading approvals…'
            : approved
              ? 'The auction is approved for this token or for all of the seller’s tokens.'
              : 'No approval yet. The seller must call approve or setApprovalForAll before start().'}
        </Step>

        <Step state="pending" step={4} title="Starting is irreversible">
          start() pulls the NFT into the contract for the full seven days. endAt becomes block.timestamp + 7 days, and
          there is no cancel function.
        </Step>
      </ul>

      {isSeller && nftState.owner !== undefined && !ownsNft ? (
        <p className="mt-4 rounded-lg border border-coral-400/25 bg-coral-500/[0.07] px-3.5 py-3 text-xs leading-5 text-coral-200">
          The connected seller address does not currently own token #{tokenId.toString()}. start() would revert.
        </p>
      ) : null}

      <div className="mt-5 space-y-3">
        {!isSeller ? (
          <p className="rounded-lg border border-cream-100/10 bg-ink-950/35 px-3.5 py-3 text-xs leading-5 text-cream-500">
            Only the seller can approve the auction contract and call start(). This wallet has no action to take here;
            everything above stays readable.
          </p>
        ) : !approved ? (
          <div>
            <Button
              variant="secondary"
              className="w-full"
              disabled={!isSeller || !ownsNft || !approveSimulation.data || approveFlow.isBusy}
              onClick={() => {
                if (approveSimulation.data) void approveFlow.run(approveSimulation.data.request, 'Approval')
              }}
            >
              {approveFlow.isBusy ? 'Approving…' : `Approve auction for token #${tokenId.toString()}`}
            </Button>
            <p className="mt-2 text-[0.6875rem] leading-5 text-cream-500">
              This approval only lets the auction contract move token #{tokenId.toString()}. It does not start the
              clock.
            </p>
            <div className="mt-2.5">
              <ActionFeedback flow={approveFlow} simulateError={isSeller && ownsNft ? approveSimulation.error : undefined} />
            </div>
          </div>
        ) : (
          <div>
            <Button
              className="w-full"
              disabled={!canStart || !startSimulation.data || startFlow.isBusy}
              onClick={() => {
                startFlow.reset()
                setAcknowledged(false)
                setConfirmOpen(true)
              }}
            >
              Start the seven-day clock
            </Button>
            <p className="mt-2 text-center text-[0.6875rem] leading-5 text-cream-500">
              A confirmation step restates the irreversible consequences before the wallet opens.
            </p>
            <div className="mt-2.5">
              <ActionFeedback flow={startFlow} simulateError={canStart ? startSimulation.error : undefined} />
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen && !startFlow.isConfirmed && !startFlow.error && !startFlow.receiptError}
        onClose={() => {
          setConfirmOpen(false)
          setAcknowledged(false)
        }}
        onConfirm={() => {
          if (startSimulation.data && acknowledged) void startFlow.run(startSimulation.data.request, 'Auction start')
        }}
        title="Start the seven-day clock?"
        description={
          <>
            This calls <span className="font-mono text-[0.8125rem] text-cream-100">start()</span> on the auction. The
            contract will pull HassanNFT #{tokenId.toString()} from your wallet and hold it in escrow until settlement.
          </>
        }
        confirmLabel="Start auction"
        busy={startFlow.isBusy}
      >
        <ul className="space-y-2.5 text-xs leading-5 text-cream-300">
          <li className="flex gap-2">
            <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-champagne-300" />
            endAt is fixed at the block timestamp of this transaction + 7 days. It cannot be extended or shortened.
          </li>
          <li className="flex gap-2">
            <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-champagne-300" />
            There is no cancel, pause or admin function. The NFT stays in the contract until someone calls end() after
            the clock.
          </li>
          <li className="flex gap-2">
            <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-champagne-300" />
            Starting bid: {auction.startingBid !== undefined ? formatEthWithSymbol(auction.startingBid, 18) : 'reading…'}.
            The first bid must be strictly higher.
          </li>
        </ul>

        <label className="mt-5 flex cursor-pointer items-start gap-2.5 rounded-lg border border-cream-100/12 bg-ink-950/40 p-3 text-xs leading-5 text-cream-200">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(event) => setAcknowledged(event.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-[var(--color-champagne-300)]"
          />
          <span>I understand this cannot be undone and the NFT will be held by the contract.</span>
        </label>
      </ConfirmDialog>
    </div>
  )
}
