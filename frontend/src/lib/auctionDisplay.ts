export function addressesEqual(a?: string, b?: string): boolean {
  return Boolean(a && b && a.toLowerCase() === b.toLowerCase())
}

export function custodyLabel({
  owner,
  seller,
  auction,
  highestBidder,
  started,
  ended,
}: {
  owner?: string
  seller?: string
  auction: string
  highestBidder?: string
  started?: boolean
  ended?: boolean
}): string {
  if (!owner) return 'Reading custody from the NFT'
  if (addressesEqual(owner, auction)) return 'Held in escrow by the auction contract'
  if (ended && addressesEqual(owner, highestBidder)) return 'Transferred to the winning bidder'
  if (addressesEqual(owner, seller)) return started ? 'Returned to the seller' : 'Still held by the seller'
  return 'Held by another account'
}

export const AUCTION_STEPS = [
  { key: 'not-started', label: 'Not started' },
  { key: 'live', label: 'Live' },
  { key: 'awaiting-settlement', label: 'Awaiting settlement' },
  { key: 'settled', label: 'Settled' },
] as const

export type AuctionStepKey = (typeof AUCTION_STEPS)[number]['key']

export function statusStepIndex(status?: AuctionStepKey): number {
  if (!status) return -1
  return AUCTION_STEPS.findIndex((step) => step.key === status)
}
