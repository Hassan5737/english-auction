import { useEffect, useRef, useState } from 'react'
import { useWallet } from '../../wallet/context'
import { formatAddress } from '../../lib/format'
import { links } from '../../lib/links'
import { Button } from '../ui/Button'

function WalletError({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <div
      role="alert"
      className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-coral-400/30 bg-ink-900/98 p-3.5 text-xs leading-5 text-coral-200 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)]"
    >
      <p>{message}</p>
      <button type="button" onClick={onDismiss} className="focus-ring mt-2 font-semibold text-coral-300 underline">
        Dismiss
      </button>
    </div>
  )
}

export function WalletButton() {
  const {
    address,
    isConnected,
    isWrongNetwork,
    chainName,
    connectorName,
    connect,
    disconnect,
    switchToSepolia,
    isConnecting,
    isSwitching,
    connectError,
    switchError,
    clearErrors,
  } = useWallet()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  if (!isConnected) {
    return (
      <div className="relative">
        <Button size="sm" variant="secondary" onClick={connect} disabled={isConnecting}>
          {isConnecting ? 'Connecting…' : 'Connect wallet'}
        </Button>
        {connectError ? <WalletError message={connectError} onDismiss={clearErrors} /> : null}
      </div>
    )
  }

  if (isWrongNetwork) {
    return (
      <div className="relative">
        <Button size="sm" variant="danger" onClick={switchToSepolia} disabled={isSwitching}>
          {isSwitching ? 'Switching…' : `Switch to Sepolia`}
        </Button>
        <span className="sr-only">Wallet is connected to {chainName ?? 'another network'}</span>
        {switchError ? <WalletError message={switchError} onDismiss={clearErrors} /> : null}
      </div>
    )
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        aria-expanded={menuOpen}
        aria-haspopup="dialog"
        className="focus-ring inline-flex h-9 items-center gap-2 rounded-full border border-sage-400/30 bg-sage-400/[0.08] px-3 text-[0.8125rem] font-semibold text-cream-100 transition-colors hover:border-sage-400/50"
      >
        <span aria-hidden="true" className="size-1.5 rounded-full bg-sage-300" />
        <span className="numeric">{address ? formatAddress(address) : 'Wallet'}</span>
      </button>

      {menuOpen ? (
        <div
          role="dialog"
          aria-label="Wallet menu"
          className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-cream-100/12 bg-ink-900/98 p-4 text-sm shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)]"
        >
          <p className="eyebrow text-cream-500">Connected wallet</p>
          <p className="numeric mt-2 break-all text-xs leading-5 text-cream-200">{address}</p>
          <p className="mt-1 text-xs text-cream-500">{connectorName ?? 'Injected'} · Ethereum Sepolia</p>
          <div className="mt-4 flex flex-col gap-2">
            {address ? (
              <a
                href={links.etherscanAddress(address)}
                target="_blank"
                rel="noreferrer noopener"
                className="focus-ring rounded-lg border border-cream-100/12 px-3 py-2 text-xs font-semibold text-cream-200 transition-colors hover:bg-cream-100/[0.06]"
              >
                View address on Etherscan
              </a>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false)
                disconnect()
              }}
              className="focus-ring rounded-lg border border-coral-400/25 px-3 py-2 text-xs font-semibold text-coral-300 transition-colors hover:bg-coral-500/[0.12]"
            >
              Disconnect
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
