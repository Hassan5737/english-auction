import { parseEventLogs, type Hex, type Log } from 'viem'
import { englishAuctionAbi } from '../abi/englishAuction'
import { DEPLOY_BLOCK, publicClient, AUCTION_ADDRESS } from './chain'

const BLOCKSCOUT_LOGS_URL = 'https://eth-sepolia.blockscout.com/api'
const CHUNK_SIZE = 5_000n

export interface AuctionEventMeta {
  id: string
  blockNumber: bigint
  logIndex: number
  transactionHash: Hex
  timestamp?: bigint
}

export type AuctionEvent = AuctionEventMeta &
  (
    | { type: 'Start' }
    | { type: 'Bid'; sender: `0x${string}`; amount: bigint }
    | { type: 'Withdraw'; bidder: `0x${string}`; amount: bigint }
    | { type: 'End'; winner: `0x${string}`; amount: bigint }
  )

function toMeta(log: Log): AuctionEventMeta {
  // Logs returned by eth_getLogs and the explorer always belong to a transaction.
  const transactionHash = (log.transactionHash ?? `0x${'0'.repeat(64)}`) as `0x${string}`
  return {
    id: `${transactionHash}-${log.logIndex}`,
    blockNumber: log.blockNumber ?? 0n,
    logIndex: log.logIndex ?? 0,
    transactionHash,
  }
}

function toAuctionEvent(log: Log): AuctionEvent | undefined {
  const parsed = parseEventLogs({ abi: englishAuctionAbi, logs: [log] })[0]
  if (!parsed) return undefined

  const meta = toMeta(log)
  const args = 'args' in parsed ? parsed.args : undefined

  switch (parsed.eventName) {
    case 'Start':
      return { ...meta, type: 'Start' }
    case 'Bid': {
      const sender = args && 'sender' in args ? args.sender : null
      const amount = args && 'amount' in args ? args.amount : null
      if (!sender || amount === null) return undefined
      return { ...meta, type: 'Bid', sender, amount }
    }
    case 'Withdraw': {
      const bidder = args && 'bidder' in args ? args.bidder : null
      const amount = args && 'amount' in args ? args.amount : null
      if (!bidder || amount === null) return undefined
      return { ...meta, type: 'Withdraw', bidder, amount }
    }
    case 'End': {
      const winner = args && 'winner' in args ? args.winner : null
      const amount = args && 'amount' in args ? args.amount : null
      if (!winner || amount === null) return undefined
      return { ...meta, type: 'End', winner, amount }
    }
    default:
      return undefined
  }
}

function sortEvents(events: AuctionEvent[]): AuctionEvent[] {
  return events.sort((a, b) => {
    if (a.blockNumber === b.blockNumber) return a.logIndex - b.logIndex
    return a.blockNumber < b.blockNumber ? -1 : 1
  })
}

async function fetchEventsFromRpc(): Promise<AuctionEvent[]> {
  const latest = await publicClient.getBlockNumber()
  const logs: Log[] = []

  for (let from = DEPLOY_BLOCK; from <= latest; from += CHUNK_SIZE) {
    const to = from + CHUNK_SIZE - 1n > latest ? latest : from + CHUNK_SIZE - 1n
    const chunk = await publicClient.getLogs({
      address: AUCTION_ADDRESS,
      fromBlock: from,
      toBlock: to,
    })
    logs.push(...chunk)
  }

  const events = logs.map(toAuctionEvent).filter((event): event is AuctionEvent => Boolean(event))

  // Attach timestamps for the (few) blocks that carry events.
  const blockNumbers = [...new Set(events.map((event) => event.blockNumber))].slice(0, 25)
  const timestamps = new Map<bigint, bigint>()
  await Promise.all(
    blockNumbers.map(async (blockNumber) => {
      try {
        const block = await publicClient.getBlock({ blockNumber, includeTransactions: false })
        timestamps.set(blockNumber, block.timestamp)
      } catch {
        // A missing timestamp only affects presentation, never ordering.
      }
    }),
  )

  return sortEvents(
    events.map((event) => ({ ...event, timestamp: timestamps.get(event.blockNumber) })),
  )
}

interface BlockscoutLog {
  address: string
  blockNumber: string
  data: string
  logIndex: string
  timeStamp: string
  topics: Array<string | null>
  transactionHash: string
  transactionIndex: string
}

function hexToBigInt(value: string): bigint {
  return BigInt(value)
}

function fromBlockscoutLog(item: BlockscoutLog): Log | undefined {
  const topics = item.topics.filter((topic): topic is string => typeof topic === 'string')
  if (topics.length === 0) return undefined

  return {
    address: item.address as `0x${string}`,
    blockHash: `0x${'0'.repeat(64)}`,
    blockNumber: hexToBigInt(item.blockNumber),
    data: item.data as Hex,
    logIndex: Number(hexToBigInt(item.logIndex)),
    removed: false,
    topics: topics as [Hex, ...Hex[]],
    transactionHash: item.transactionHash as Hex,
    transactionIndex: Number(hexToBigInt(item.transactionIndex)),
  } as Log
}

async function fetchEventsFromBlockscout(): Promise<AuctionEvent[]> {
  const url = new URL(BLOCKSCOUT_LOGS_URL)
  url.searchParams.set('module', 'logs')
  url.searchParams.set('action', 'getLogs')
  url.searchParams.set('fromBlock', DEPLOY_BLOCK.toString())
  url.searchParams.set('toBlock', 'latest')
  url.searchParams.set('address', AUCTION_ADDRESS)

  const response = await fetch(url, { headers: { accept: 'application/json' } })
  if (!response.ok) {
    throw new Error(`Blockscout log request failed with HTTP ${response.status}`)
  }

  const payload = (await response.json()) as { status: string; result?: BlockscoutLog[] | string }
  if (payload.status !== '1' || !Array.isArray(payload.result)) {
    // Blockscout reports "No logs found" with status "0"; that is a valid empty result.
    return []
  }

  const events: AuctionEvent[] = []
  for (const item of payload.result) {
    const log = fromBlockscoutLog(item)
    if (!log) continue
    const event = toAuctionEvent(log)
    if (!event) continue
    events.push({ ...event, timestamp: hexToBigInt(item.timeStamp) })
  }

  return sortEvents(events)
}

/**
 * The auction is read straight from the public RPC. Historic logs are pruned by
 * some public nodes, so a full deploy-block scan falls back to the Blockscout
 * explorer index for the same address and range.
 *
 * No auction event can exist before start(): the constructor emits nothing and
 * every other event is gated by started. Skipping the log scan in that state is
 * both exact and avoids hitting pruned-history errors for a query that cannot
 * return anything.
 */
export async function fetchAuctionEvents(): Promise<AuctionEvent[]> {
  const started = await publicClient.readContract({
    address: AUCTION_ADDRESS,
    abi: englishAuctionAbi,
    functionName: 'started',
  })

  if (!started) return []

  try {
    return await fetchEventsFromRpc()
  } catch (rpcError) {
    try {
      return await fetchEventsFromBlockscout()
    } catch (indexerError) {
      const message = indexerError instanceof Error ? indexerError.message : 'Unknown indexer error'
      const cause = rpcError instanceof Error ? rpcError.message : 'Unknown RPC error'
      throw new Error(`Unable to load auction events (${message}; RPC: ${cause})`)
    }
  }
}
