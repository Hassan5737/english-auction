import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useWaitForTransactionReceipt, useWriteContract } from 'wagmi'
import type { Hex } from 'viem'
import { describeActionError, type ActionError } from '../lib/errors'
import { links } from '../lib/links'

export interface ContractWriteFlow {
  run: (request: unknown, label: string) => Promise<void>
  reset: () => void
  error: ActionError | null
  pendingLabel?: string
  isAwaitingSignature: boolean
  isConfirming: boolean
  isConfirmed: boolean
  isBusy: boolean
  hash?: Hex
  explorerUrl?: string
  receiptError: ActionError | null
}

/**
 * One write lane per action card: wallet signature, receipt, mapped errors and
 * a single query invalidation once the receipt lands. Reads stay live because
 * every auction read is invalidated together.
 */
export function useContractWriteFlow(): ContractWriteFlow {
  const queryClient = useQueryClient()
  const {
    writeContractAsync,
    isPending: isAwaitingSignature,
  } = useWriteContract()
  const [hash, setHash] = useState<Hex>()
  const [pendingLabel, setPendingLabel] = useState<string>()
  const [localError, setLocalError] = useState<ActionError | null>(null)
  const invalidatedHash = useRef<Hex | undefined>(undefined)

  const receipt = useWaitForTransactionReceipt({
    hash,
    query: { enabled: Boolean(hash) },
  })

  useEffect(() => {
    if (!receipt.isSuccess || !hash || invalidatedHash.current === hash) return
    invalidatedHash.current = hash
    void queryClient.invalidateQueries()
  }, [hash, queryClient, receipt.isSuccess])

  const run = async (request: unknown, label: string) => {
    setLocalError(null)
    setPendingLabel(label)
    setHash(undefined)
    try {
      // The request always comes from useSimulateContract; wagmi's generic
      // write parameters cannot express that narrowed union.
      const nextHash = await writeContractAsync(request as never)
      setHash(nextHash)
    } catch (error) {
      setLocalError(describeActionError(error))
      setPendingLabel(undefined)
    }
  }

  const reset = () => {
    setHash(undefined)
    setPendingLabel(undefined)
    setLocalError(null)
  }

  const error = localError
  const receiptError = receipt.isError ? describeActionError(receipt.error) : null

  return {
    run,
    reset,
    error,
    pendingLabel,
    isAwaitingSignature,
    isConfirming: receipt.isLoading,
    isConfirmed: receipt.isSuccess,
    isBusy: isAwaitingSignature || receipt.isLoading,
    hash,
    explorerUrl: hash ? links.etherscanTx(hash) : undefined,
    receiptError,
  }
}
