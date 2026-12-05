import { useState, type ReactNode } from 'react'
import { useAccount, useConnect, useDisconnect, useSwitchChain } from 'wagmi'
import { sepolia } from 'viem/chains'
import { describeWalletError } from '../lib/errors'
import { WalletContext } from './context'

export function WalletProvider({ children }: { children: ReactNode }) {
  const { address, isConnected, chain, chainId, connector } = useAccount()
  const {
    connect,
    connectors,
    isPending: isConnecting,
    error: connectErrorRaw,
    reset: resetConnect,
  } = useConnect()
  const { disconnect } = useDisconnect()
  const {
    switchChain,
    isPending: isSwitching,
    error: switchErrorRaw,
    reset: resetSwitch,
  } = useSwitchChain()
  const [localError, setLocalError] = useState<string>()

  const injectedConnector = connectors.find((candidate) => candidate.id === 'injected') ?? connectors[0]

  const handleConnect = () => {
    setLocalError(undefined)
    if (!injectedConnector) {
      setLocalError('No injected wallet was detected. Install a browser wallet or open the app inside one.')
      return
    }
    connect({ connector: injectedConnector })
  }

  const handleSwitch = () => {
    switchChain({ chainId: sepolia.id })
  }

  const connectError = localError
    ? localError
    : connectErrorRaw
      ? describeWalletError(connectErrorRaw, 'The wallet connection failed.')
      : undefined

  const switchError = switchErrorRaw
    ? describeWalletError(switchErrorRaw, 'The network switch failed. Change the network inside your wallet.')
    : undefined

  const clearErrors = () => {
    setLocalError(undefined)
    resetConnect()
    resetSwitch()
  }

  const isWrongNetwork = isConnected && chainId !== undefined && chainId !== sepolia.id

  return (
    <WalletContext.Provider
      value={{
        address,
        isConnected,
        chainId,
        chainName: chain?.name,
        isWrongNetwork,
        connectorName: connector?.name,
        connect: handleConnect,
        disconnect: () => disconnect(),
        switchToSepolia: handleSwitch,
        isConnecting,
        isSwitching,
        connectError,
        switchError,
        clearErrors,
      }}
    >
      {children}
    </WalletContext.Provider>
  )
}
