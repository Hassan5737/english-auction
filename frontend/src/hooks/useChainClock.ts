import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { publicClient } from '../lib/chain'

const CLOCK_REFETCH_MS = 12_000

export interface ChainClock {
  /** Latest block timestamp, advanced locally by the elapsed wall-clock time. */
  chainNow?: bigint
  blockNumber?: bigint
  blockTimestamp?: bigint
  isLoading: boolean
  isError: boolean
  updatedAt?: number
  refresh: () => void
}

export function useChainClock(): ChainClock {
  const query = useQuery({
    queryKey: ['chain-clock'],
    queryFn: async () => {
      const block = await publicClient.getBlock({ blockTag: 'latest', includeTransactions: false })
      return {
        timestamp: block.timestamp,
        blockNumber: block.number,
        fetchedAt: Date.now(),
      }
    },
    refetchInterval: CLOCK_REFETCH_MS,
    staleTime: 0,
    refetchOnWindowFocus: true,
  })

  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1_000)
    return () => window.clearInterval(timer)
  }, [])

  const data = query.data
  const chainNow = data
    ? data.timestamp + BigInt(Math.max(0, Math.floor((now - data.fetchedAt) / 1_000)))
    : undefined

  return {
    chainNow,
    blockNumber: data?.blockNumber,
    blockTimestamp: data?.timestamp,
    isLoading: query.isLoading,
    isError: query.isError,
    updatedAt: query.dataUpdatedAt || undefined,
    refresh: () => void query.refetch(),
  }
}
