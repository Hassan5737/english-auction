import { BaseError, ContractFunctionRevertedError } from 'viem'

export type ActionErrorKind = 'revert' | 'rejected' | 'funds' | 'network' | 'unknown'

export interface ActionError {
  kind: ActionErrorKind
  title: string
  message: string
  reason?: string
}

const revertCopy: Record<string, { title: string; message: string }> = {
  started: {
    title: 'Auction already started',
    message: 'start() can only run once. This deployment has already used it.',
  },
  'not seller': {
    title: 'Only the seller can start',
    message: 'The connected wallet is not the seller recorded by the contract.',
  },
  'not started': {
    title: 'Auction not started',
    message: 'The seller has not opened this auction yet.',
  },
  ended: {
    title: 'Bidding has closed',
    message: 'The block timestamp is at or past endAt, so the contract no longer accepts bids or another start.',
  },
  'value < highest': {
    title: 'Bid is too low',
    message: 'The contract requires msg.value to be strictly greater than the current highest bid.',
  },
  'not ended': {
    title: 'The clock is still running',
    message: 'end() requires block.timestamp to be at or past endAt.',
  },
  'Transfer failed': {
    title: 'ETH transfer failed',
    message: 'The recipient rejected the transfer, so the whole transaction was reverted.',
  },
  'ERC721: caller is not token owner or approved': {
    title: 'Auction is not approved',
    message: 'The seller must approve the auction contract for this token before start() can move it.',
  },
  ERC721InsufficientApproval: {
    title: 'Auction is not approved',
    message: 'The seller must approve the auction contract for this token before start() can move it.',
  },
  ERC721NonexistentToken: {
    title: 'Token not found',
    message: 'The NFT contract does not recognise this token id.',
  },
}

function normalizeReason(reason: string | undefined): string | undefined {
  return reason?.replace(/^['"]|['"]$/g, '').replace(/\.$/, '').trim() || undefined
}

function findReason(error: unknown): string | undefined {
  if (error instanceof BaseError) {
    const reverted = error.walk((entry) => entry instanceof ContractFunctionRevertedError) as
      | ContractFunctionRevertedError
      | null
    if (reverted) {
      const reason = normalizeReason(reverted.reason)
      if (reason) return reason
      const name = reverted.data?.errorName
      if (name) return name
    }
  }

  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
  const match =
    /execution reverted:?\s*([^\n]+)/i.exec(message) ??
    /reverted with (?:the following )?reason(?: string)?:?\s*["']?([^"'\n]+)/i.exec(message)
  return normalizeReason(match?.[1])
}

export function describeActionError(error: unknown): ActionError | null {
  if (!error) return null

  const message = error instanceof Error ? error.message : String(error)

  if (/user rejected|user denied|rejected the request|declined/i.test(message)) {
    return {
      kind: 'rejected',
      title: 'Request declined',
      message: 'Nothing was sent. You can try again whenever you are ready.',
    }
  }

  if (/insufficient funds|exceeds the balance/i.test(message)) {
    return {
      kind: 'funds',
      title: 'Not enough Sepolia ETH',
      message: 'The wallet does not hold enough ETH to cover this value and gas.',
    }
  }

  if (/chain mismatch|wrong network|does not match the target chain/i.test(message)) {
    return {
      kind: 'network',
      title: 'Wrong network',
      message: 'Switch the wallet to Ethereum Sepolia before signing.',
    }
  }

  const reason = findReason(error)
  if (reason) {
    const direct = revertCopy[reason] ?? revertCopy[reason.replace(/^Error:\s*/, '')]
    if (direct) return { kind: 'revert', reason, ...direct }

    const custom = Object.entries(revertCopy).find(([key]) => reason.startsWith(key))
    if (custom) return { kind: 'revert', reason, ...custom[1] }

    return {
      kind: 'revert',
      title: 'Transaction would revert',
      message: 'The contract rejected this transaction with the reason below.',
      reason,
    }
  }

  if (/revert/i.test(message)) {
    return {
      kind: 'revert',
      title: 'Simulation reverted',
      message: 'The contract rejected this call. The auction state may have changed; review it and try again.',
    }
  }

  return {
    kind: 'unknown',
    title: 'Transaction failed',
    message: message.length > 240 ? `${message.slice(0, 240)}…` : message,
  }
}

export function describeWalletError(error: unknown, fallback: string): string {
  const message = error instanceof Error ? error.message : String(error)
  if (/user rejected|user denied|rejected the request|declined/i.test(message)) {
    return 'The request was rejected in your wallet.'
  }
  if (/no injected|provider not found|provider is not available|window\.ethereum/i.test(message)) {
    return 'No injected wallet was detected. Install a browser wallet or open the app inside one.'
  }
  if (/unrecognized chain|chain .* not (?:added|configured)|try adding the chain/i.test(message)) {
    return 'The wallet does not recognise Sepolia. Add Sepolia to the wallet, then switch again.'
  }
  if (/already pending|already connected/i.test(message)) {
    return 'A wallet request is already open. Finish it in the wallet first.'
  }
  return fallback
}
