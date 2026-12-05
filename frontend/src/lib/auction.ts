import { decodeAbiParameters, parseEther, zeroAddress } from 'viem'
import { appConfig } from '../config'
import { publicClient } from './chain'

/**
 * The contract has no `startingBid` getter: the constructor writes `_startingBid`
 * straight into `highestBid`. The only authoritative source is the deployment
 * calldata, so decode the three constructor arguments from its tail.
 */
export async function readStartingBid(): Promise<bigint> {
  const transaction = await publicClient.getTransaction({ hash: appConfig.deployTxHash })

  if (transaction.to !== null) {
    throw new Error('Deployment transaction is not a contract creation transaction')
  }

  const tail = transaction.input.slice(-192)
  if (!/^[0-9a-fA-F]{192}$/.test(tail)) {
    throw new Error('Deployment calldata does not end with three static constructor arguments')
  }

  const [nft, nftId, startingBid] = decodeAbiParameters(
    [{ type: 'address' }, { type: 'uint256' }, { type: 'uint256' }],
    `0x${tail}`,
  )

  if (nft.toLowerCase() !== appConfig.nftAddress.toLowerCase()) {
    throw new Error('Deployment calldata references a different NFT contract')
  }
  if (nftId !== appConfig.nftId) {
    throw new Error('Deployment calldata references a different token id')
  }

  return startingBid
}

export type AuctionStatus = 'not-started' | 'live' | 'awaiting-settlement' | 'settled'

export function deriveAuctionStatus({
  started,
  ended,
  endAt,
  chainNow,
}: {
  started: boolean
  ended: boolean
  endAt: bigint
  chainNow?: bigint
}): AuctionStatus | undefined {
  if (!started) return 'not-started'
  if (ended) return 'settled'
  if (chainNow === undefined) return undefined
  return chainNow < endAt ? 'live' : 'awaiting-settlement'
}

export function remainingSeconds(endAt: bigint, chainNow: bigint): number {
  const remaining = endAt > chainNow ? endAt - chainNow : 0n
  return Number(remaining)
}

export const QUICK_BID_INCREMENT = parseEther('0.01')

/** `bid()` requires `msg.value > highestBid`, so the minimum is one wei above it. */
export function minimumNextBid(highestBid: bigint): bigint {
  return highestBid + 1n
}

/** Convenience shortcut: outbid by exactly 0.01 ETH using parseEther units. */
export function quickBidAmount(highestBid: bigint): bigint {
  return highestBid + QUICK_BID_INCREMENT
}

export function hasBids(highestBidder: `0x${string}` | undefined): boolean {
  return Boolean(highestBidder && highestBidder !== zeroAddress)
}

/** Parse a user-typed ETH string without throwing; empty or invalid input returns undefined. */
export function tryParseEther(value: string): bigint | undefined {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  try {
    const amount = parseEther(trimmed)
    return amount > 0n ? amount : undefined
  } catch {
    return undefined
  }
}

export const ZERO_ADDRESS = zeroAddress
