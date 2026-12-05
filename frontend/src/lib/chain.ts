import { createPublicClient, http } from 'viem'
import { sepolia } from 'viem/chains'
import { englishAuctionAbi } from '../abi/englishAuction'
import { appConfig } from '../config'

export const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(appConfig.rpcUrl, {
    timeout: 20_000,
    retryCount: 2,
  }),
})

export const AUCTION_ADDRESS = appConfig.auctionAddress
export const NFT_ADDRESS = appConfig.nftAddress
export const NFT_ID = appConfig.nftId
export const DEPLOY_BLOCK = appConfig.deployBlock
export const DEPLOY_TX_HASH = appConfig.deployTxHash

export const auctionContract = {
  address: AUCTION_ADDRESS,
  abi: englishAuctionAbi,
} as const

export const nftContract = {
  address: NFT_ADDRESS,
} as const
