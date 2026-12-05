import { getAddress, isAddress, isHex } from 'viem'

const SEPOLIA_CHAIN_ID = 11155111

const defaults = {
  rpcUrl: 'https://ethereum-sepolia-rpc.publicnode.com',
  auctionAddress: '0x60A26d0D8dFf09B0B911e9c02FFe25AA7C70eA54',
  nftAddress: '0x9b3FDaEa3b4f2C4732Cb932a45aE49bDb4b6edfE',
  nftId: '0',
  deployTxHash: '0xc3904f5f57fab2b104e9424de74afb16227f3943d5d9d434ae360077f0bd4550',
  deployBlock: '12261265',
  nftProjectUrl: 'https://github.com/Hassan5737/erc721-nft-project',
} as const

function readAddress(value: string | undefined, label: string, fallback: string): `0x${string}` {
  const candidate = value?.trim() || fallback
  if (!isAddress(candidate, { strict: false })) {
    throw new Error(`${label} is not a valid Ethereum address: "${candidate}"`)
  }
  return getAddress(candidate.toLowerCase())
}

function readChainId(value: string | undefined): number {
  const chainId = value?.trim() ? Number(value) : SEPOLIA_CHAIN_ID
  if (!Number.isSafeInteger(chainId) || chainId <= 0) {
    throw new Error(`VITE_CHAIN_ID is not a valid chain id: "${value}"`)
  }
  if (chainId !== SEPOLIA_CHAIN_ID) {
    throw new Error(`This app targets Ethereum Sepolia (${SEPOLIA_CHAIN_ID}), received chain id ${chainId}`)
  }
  return chainId
}

function readTokenId(value: string | undefined): bigint {
  const candidate = value?.trim() || defaults.nftId
  if (!/^\d+$/.test(candidate)) {
    throw new Error(`VITE_NFT_ID is not a valid token id: "${candidate}"`)
  }
  return BigInt(candidate)
}

function readBlockNumber(value: string | undefined): number {
  const candidate = value?.trim() || defaults.deployBlock
  const parsed = Number(candidate)
  if (!Number.isSafeInteger(parsed) || parsed < 0) {
    throw new Error(`VITE_DEPLOY_BLOCK is not a valid block number: "${candidate}"`)
  }
  return parsed
}

function readRpcUrl(value: string | undefined): string {
  const candidate = value?.trim() || defaults.rpcUrl
  let parsed: URL
  try {
    parsed = new URL(candidate)
  } catch {
    throw new Error(`VITE_RPC_URL is not a valid URL: "${candidate}"`)
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('VITE_RPC_URL must use http or https')
  }
  return candidate
}

function readTxHash(value: string | undefined): `0x${string}` {
  const candidate = value?.trim() || defaults.deployTxHash
  if (!isHex(candidate) || candidate.length !== 66) {
    throw new Error(`VITE_DEPLOY_TX_HASH is not a valid transaction hash: "${candidate}"`)
  }
  return candidate
}

function readUrl(value: string | undefined, label: string, fallback: string): string {
  const candidate = value?.trim() || fallback
  try {
    const parsed = new URL(candidate)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') throw new Error()
  } catch {
    throw new Error(`${label} is not a valid URL: "${candidate}"`)
  }
  return candidate
}

export const appConfig = Object.freeze({
  chainId: readChainId(import.meta.env.VITE_CHAIN_ID),
  rpcUrl: readRpcUrl(import.meta.env.VITE_RPC_URL),
  auctionAddress: readAddress(import.meta.env.VITE_AUCTION_ADDRESS, 'VITE_AUCTION_ADDRESS', defaults.auctionAddress),
  nftAddress: readAddress(import.meta.env.VITE_NFT_ADDRESS, 'VITE_NFT_ADDRESS', defaults.nftAddress),
  nftId: readTokenId(import.meta.env.VITE_NFT_ID),
  deployTxHash: readTxHash(import.meta.env.VITE_DEPLOY_TX_HASH),
  deployBlock: BigInt(readBlockNumber(import.meta.env.VITE_DEPLOY_BLOCK)),
  nftProjectUrl: readUrl(import.meta.env.VITE_NFT_PROJECT_URL, 'VITE_NFT_PROJECT_URL', defaults.nftProjectUrl),
})

export const TOKEN_SYMBOL = 'ETH'
export const AUCTION_DURATION_SECONDS = 7 * 24 * 60 * 60
