import { useQuery } from '@tanstack/react-query'
import { useReadContract, useReadContracts } from 'wagmi'
import type { Address } from 'viem'
import { erc721Abi } from 'viem'
import { auctionContract, NFT_ADDRESS, NFT_ID } from '../lib/chain'
import { deriveAuctionStatus, remainingSeconds, hasBids, minimumNextBid, quickBidAmount, readStartingBid, ZERO_ADDRESS } from '../lib/auction'
import { useChainClock } from './useChainClock'

const REFRESH_MS = 12_000

function resultOf<T>(entry: { status: string; result?: unknown } | undefined): T | undefined {
  return entry?.status === 'success' ? (entry.result as T) : undefined
}

export interface AuctionState {
  isLoading: boolean
  isError: boolean
  error: Error | null
  seller?: Address
  nft?: Address
  nftId?: bigint
  started?: boolean
  ended?: boolean
  endAt?: bigint
  highestBid?: bigint
  highestBidder?: Address
  startingBid?: bigint
  chainNow?: bigint
  status?: ReturnType<typeof deriveAuctionStatus>
  remainingSeconds?: number
  hasBids: boolean
  minimumNextBid?: bigint
  quickBid?: bigint
  refetch: () => void
}

export function useAuctionState(): AuctionState {
  const reads = useReadContracts({
    contracts: [
      { ...auctionContract, functionName: 'seller' },
      { ...auctionContract, functionName: 'nft' },
      { ...auctionContract, functionName: 'nftId' },
      { ...auctionContract, functionName: 'started' },
      { ...auctionContract, functionName: 'ended' },
      { ...auctionContract, functionName: 'endAt' },
      { ...auctionContract, functionName: 'highestBid' },
      { ...auctionContract, functionName: 'highestBidder' },
    ],
    query: {
      refetchInterval: REFRESH_MS,
      staleTime: 8_000,
    },
  })

  const startingBidQuery = useQuery({
    queryKey: ['starting-bid', auctionContract.address],
    queryFn: readStartingBid,
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: Number.POSITIVE_INFINITY,
    retry: 1,
  })

  const clock = useChainClock()

  const data = reads.data
  const seller = resultOf<Address>(data?.[0])
  const nft = resultOf<Address>(data?.[1])
  const nftId = resultOf<bigint>(data?.[2])
  const started = resultOf<boolean>(data?.[3])
  const ended = resultOf<boolean>(data?.[4])
  const endAt = resultOf<bigint>(data?.[5])
  const highestBid = resultOf<bigint>(data?.[6])
  const highestBidder = resultOf<Address>(data?.[7])

  const status =
    started !== undefined && ended !== undefined && endAt !== undefined
      ? deriveAuctionStatus({ started, ended, endAt, chainNow: clock.chainNow })
      : undefined

  // Before the first bid, `highestBid` still equals the constructor's starting bid.
  // Once bidding has begun, the deployment calldata is the only remaining source.
  const startingBid = startingBidQuery.data ?? (highestBidder === ZERO_ADDRESS ? highestBid : undefined)

  return {
    isLoading: reads.isLoading || startingBidQuery.isLoading || clock.isLoading,
    isError: reads.isError,
    error: reads.error,
    seller,
    nft,
    nftId,
    started,
    ended,
    endAt,
    highestBid,
    highestBidder,
    startingBid,
    chainNow: clock.chainNow,
    status,
    remainingSeconds:
      endAt !== undefined && clock.chainNow !== undefined
        ? remainingSeconds(endAt, clock.chainNow)
        : undefined,
    hasBids: hasBids(highestBidder),
    minimumNextBid: highestBid !== undefined ? minimumNextBid(highestBid) : undefined,
    quickBid: highestBid !== undefined ? quickBidAmount(highestBid) : undefined,
    refetch: () => void reads.refetch(),
  }
}

export function useAuctionBidBalance(bidder?: Address) {
  return useReadContract({
    ...auctionContract,
    functionName: 'bids',
    args: bidder ? [bidder] : undefined,
    query: {
      enabled: Boolean(bidder),
      refetchInterval: REFRESH_MS,
      staleTime: 8_000,
    },
  })
}

export function useNftCollection(seller?: Address) {
  const reads = useReadContracts({
    contracts: [
      { address: NFT_ADDRESS, abi: erc721Abi, functionName: 'name' },
      { address: NFT_ADDRESS, abi: erc721Abi, functionName: 'symbol' },
      { address: NFT_ADDRESS, abi: erc721Abi, functionName: 'ownerOf', args: [NFT_ID] },
      { address: NFT_ADDRESS, abi: erc721Abi, functionName: 'tokenURI', args: [NFT_ID] },
      { address: NFT_ADDRESS, abi: erc721Abi, functionName: 'getApproved', args: [NFT_ID] },
    ],
    query: {
      refetchInterval: REFRESH_MS,
      staleTime: 8_000,
    },
  })

  const approvedForAll = useReadContract({
    address: NFT_ADDRESS,
    abi: erc721Abi,
    functionName: 'isApprovedForAll',
    args: seller ? [seller, auctionContract.address] : undefined,
    query: {
      enabled: Boolean(seller),
      refetchInterval: REFRESH_MS,
      staleTime: 8_000,
    },
  })

  const data = reads.data
  const name = resultOf<string>(data?.[0])
  const symbol = resultOf<string>(data?.[1])
  const owner = resultOf<Address>(data?.[2])
  const tokenUri = resultOf<string>(data?.[3])
  const approved = resultOf<Address>(data?.[4])

  return {
    isLoading: reads.isLoading,
    isError: reads.isError,
    error: reads.error,
    name,
    symbol,
    owner,
    tokenUri,
    approved,
    approvedForAll: approvedForAll.data,
    isAuctionApproved:
      approved?.toLowerCase() === auctionContract.address.toLowerCase() || approvedForAll.data === true,
    refetch: () => {
      void reads.refetch()
      void approvedForAll.refetch()
    },
  }
}
