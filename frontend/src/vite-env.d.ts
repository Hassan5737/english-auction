/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_RPC_URL?: string
  readonly VITE_CHAIN_ID?: string
  readonly VITE_AUCTION_ADDRESS?: string
  readonly VITE_NFT_ADDRESS?: string
  readonly VITE_NFT_ID?: string
  readonly VITE_DEPLOY_TX_HASH?: string
  readonly VITE_DEPLOY_BLOCK?: string
  readonly VITE_NFT_PROJECT_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
