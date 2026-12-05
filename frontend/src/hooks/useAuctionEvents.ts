import { useQuery } from '@tanstack/react-query'
import { fetchAuctionEvents } from '../lib/auctionEvents'

export function useAuctionEvents() {
  const query = useQuery({
    queryKey: ['auction-events'],
    queryFn: fetchAuctionEvents,
    refetchInterval: 30_000,
    staleTime: 15_000,
    refetchOnWindowFocus: true,
    retry: 1,
  })

  const events = query.data ?? []

  return {
    events,
    newestFirst: [...events].reverse(),
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    updatedAt: query.dataUpdatedAt || undefined,
    refetch: () => void query.refetch(),
  }
}
