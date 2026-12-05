import { appConfig } from '../config'

const etherscanBase = 'https://sepolia.etherscan.io'
const blockscoutBase = 'https://eth-sepolia.blockscout.com'

export const links = {
  etherscanAddress: (address: string) => `${etherscanBase}/address/${address}`,
  etherscanTx: (hash: string) => `${etherscanBase}/tx/${hash}`,
  blockscoutAddress: (address: string) => `${blockscoutBase}/address/${address}`,
  blockscoutTx: (hash: string) => `${blockscoutBase}/tx/${hash}`,
  sourcifyAuction: `https://repo.sourcify.dev/11155111/${appConfig.auctionAddress}`,
  auctionEtherscan: `${etherscanBase}/address/${appConfig.auctionAddress}`,
  auctionBlockscout: `${blockscoutBase}/address/${appConfig.auctionAddress}`,
  nftEtherscan: `${etherscanBase}/address/${appConfig.nftAddress}`,
  nftBlockscout: `${blockscoutBase}/address/${appConfig.nftAddress}`,
  deployTx: `${etherscanBase}/tx/${appConfig.deployTxHash}`,
  nftProject: appConfig.nftProjectUrl,
  github: 'https://github.com/Hassan5737',
  linkedin: 'https://www.linkedin.com/in/hassan-ahmed-assad/',
} as const
