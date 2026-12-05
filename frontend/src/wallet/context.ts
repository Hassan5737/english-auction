import { createContext, useContext } from 'react'
import type { Address } from 'viem'

export interface WalletContextValue {
  address?: Address
  isConnected: boolean
  chainId?: number
  chainName?: string
  isWrongNetwork: boolean
  connectorName?: string
  connect: () => void
  disconnect: () => void
  switchToSepolia: () => void
  isConnecting: boolean
  isSwitching: boolean
  connectError?: string
  switchError?: string
  clearErrors: () => void
}

export const WalletContext = createContext<WalletContextValue | null>(null)

export function useWallet(): WalletContextValue {
  const context = useContext(WalletContext)
  if (!context) throw new Error('useWallet must be used inside WalletProvider')
  return context
}
