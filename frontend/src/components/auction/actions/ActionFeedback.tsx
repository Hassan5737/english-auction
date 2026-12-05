import type { ReactNode } from 'react'
import type { ActionError } from '../../../lib/errors'
import { describeActionError } from '../../../lib/errors'
import type { ContractWriteFlow } from '../../../hooks/useContractWriteFlow'
import { ExternalIcon } from '../../ui/Button'

function Note({
  tone,
  title,
  children,
  onDismiss,
}: {
  tone: 'coral' | 'gold' | 'sage'
  title: string
  children?: ReactNode
  onDismiss?: () => void
}) {
  const toneClasses = {
    coral: 'border-coral-400/30 bg-coral-500/[0.08] text-coral-100',
    gold: 'border-champagne-300/25 bg-champagne-300/[0.07] text-champagne-100',
    sage: 'border-sage-400/30 bg-sage-400/[0.08] text-sage-100',
  } as const

  return (
    <div role="status" className={`rounded-xl border px-3.5 py-3 text-xs leading-5 ${toneClasses[tone]}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{title}</p>
          {children ? <div className="mt-1 text-current/80 [&_a]:font-semibold [&_a]:underline">{children}</div> : null}
        </div>
        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss message"
            className="focus-ring shrink-0 rounded p-0.5 text-current/70 transition-opacity hover:opacity-100"
          >
            <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3" fill="none">
              <path d="m3 3 6 6M9 3 3 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        ) : null}
      </div>
    </div>
  )
}

function ErrorNote({ error, onDismiss }: { error: ActionError; onDismiss?: () => void }) {
  return (
    <Note tone="coral" title={error.title} onDismiss={onDismiss}>
      <p>{error.message}</p>
      {error.reason ? <p className="mt-1 font-mono text-[0.6875rem] opacity-80">Revert: {error.reason}</p> : null}
    </Note>
  )
}

/**
 * Every action card renders the same honest feedback: the mapped revert reason,
 * the wallet step, the confirmation, and the transaction link.
 */
export function ActionFeedback({
  flow,
  simulateError,
}: {
  flow: ContractWriteFlow
  simulateError?: unknown
}) {
  const simulation = simulateError ? describeActionError(simulateError) : null

  return (
    <div aria-live="polite" className="space-y-2.5">
      {flow.error ? <ErrorNote error={flow.error} onDismiss={flow.reset} /> : null}
      {!flow.error && flow.receiptError ? <ErrorNote error={flow.receiptError} onDismiss={flow.reset} /> : null}
      {!flow.error && !flow.receiptError && simulation ? (
        <ErrorNote error={simulation} />
      ) : null}
      {!flow.error && !flow.receiptError && !simulation && flow.isAwaitingSignature ? (
        <Note tone="gold" title="Confirm in your wallet">
          <p>The transaction is prepared and simulated. Nothing is sent until you approve it.</p>
        </Note>
      ) : null}
      {flow.isConfirming ? (
        <Note tone="gold" title="Confirming on Sepolia">
          <p>
            {flow.pendingLabel ?? 'Transaction'} is mining. The auction reads refresh automatically once it lands.
          </p>
        </Note>
      ) : null}
      {flow.isConfirmed && flow.hash ? (
        <Note tone="sage" title="Confirmed on Sepolia" onDismiss={flow.reset}>
          <p>
            {flow.pendingLabel ?? 'Transaction'} mined successfully.{' '}
            {flow.explorerUrl ? (
              <a href={flow.explorerUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1">
                View transaction <ExternalIcon />
              </a>
            ) : null}
          </p>
        </Note>
      ) : null}
    </div>
  )
}
