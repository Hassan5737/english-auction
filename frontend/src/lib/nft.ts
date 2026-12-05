import { useQuery } from '@tanstack/react-query'

/**
 * Ordered IPFS gateways. Pinata is first because the lot's metadata is pinned
 * there and public gateways rate-limit aggressively; the rest are fallbacks.
 */
export const IPFS_GATEWAYS = [
  'https://gateway.pinata.cloud/ipfs/',
  'https://ipfs.io/ipfs/',
  'https://dweb.link/ipfs/',
  'https://4everland.io/ipfs/',
] as const

const REQUEST_TIMEOUT_MS = 9_000

export interface NftAttribute {
  traitType: string
  value: string
}

export interface NftMetadata {
  name?: string
  description?: string
  image?: string
  externalUrl?: string
  attributes: NftAttribute[]
}

export interface NftMetadataResult {
  metadata: NftMetadata | null
  source: 'on-chain' | 'ipfs' | 'http' | 'none'
  resolvedFrom?: string
  error?: string
}

function ipfsPath(uri: string): string {
  let path = uri.slice('ipfs://'.length)
  if (path.startsWith('ipfs/')) path = path.slice(5)
  return path
}

export function ipfsGatewayUrls(uri: string): string[] {
  if (!uri.startsWith('ipfs://')) return []
  const path = ipfsPath(uri)
  if (!path) return []
  return IPFS_GATEWAYS.map((gateway) => `${gateway}${path}`)
}

export function resolveMediaSources(uri: string | undefined): string[] {
  if (!uri) return []
  if (uri.startsWith('ipfs://')) return ipfsGatewayUrls(uri)
  if (uri.startsWith('data:') || /^https?:\/\//i.test(uri)) return [uri]
  return []
}

function decodeBase64(value: string): string {
  const binary = atob(value.trim())
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

function decodeDataUri(uri: string): unknown {
  const match = /^data:([^,]*?),(.*)$/s.exec(uri)
  if (!match) return undefined
  const meta = match[1] ?? ''
  const body = match[2] ?? ''
  const isBase64 = meta.includes(';base64')
  const text = isBase64 ? decodeBase64(body) : decodeURIComponent(body)
  return JSON.parse(text)
}

function normalizeMetadata(value: unknown): NftMetadata | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const record = value as Record<string, unknown>

  const name = typeof record.name === 'string' && record.name.trim() ? record.name.trim() : undefined
  const description =
    typeof record.description === 'string' && record.description.trim() ? record.description.trim() : undefined
  const image = typeof record.image === 'string' && record.image.trim() ? record.image.trim() : undefined
  const externalUrl =
    typeof record.external_url === 'string' && /^https?:\/\//i.test(record.external_url)
      ? record.external_url
      : undefined

  const attributes: NftAttribute[] = Array.isArray(record.attributes)
    ? record.attributes.flatMap((attribute) => {
        if (!attribute || typeof attribute !== 'object') return []
        const entry = attribute as Record<string, unknown>
        const traitType =
          typeof entry.trait_type === 'string' && entry.trait_type.trim() ? entry.trait_type.trim() : undefined
        const rawValue = entry.value
        const displayValue =
          typeof rawValue === 'string' || typeof rawValue === 'number' || typeof rawValue === 'boolean'
            ? String(rawValue)
            : undefined
        return traitType && displayValue ? [{ traitType, value: displayValue }] : []
      })
    : []

  if (!name && !description && !image && attributes.length === 0) return null

  return { name, description, image, externalUrl, attributes }
}

async function fetchJson(url: string): Promise<unknown> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { accept: 'application/json' },
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const text = await response.text()
    try {
      return JSON.parse(text) as unknown
    } catch {
      throw new Error('Response is not JSON')
    }
  } finally {
    window.clearTimeout(timer)
  }
}

export async function loadNftMetadata(tokenUri: string): Promise<NftMetadataResult> {
  if (!tokenUri) {
    return { metadata: null, source: 'none', error: 'The NFT does not expose a token URI.' }
  }

  if (tokenUri.startsWith('data:')) {
    try {
      const metadata = normalizeMetadata(decodeDataUri(tokenUri))
      if (!metadata) throw new Error('On-chain metadata is empty or malformed')
      return { metadata, source: 'on-chain', resolvedFrom: 'tokenURI data URI' }
    } catch (error) {
      return {
        metadata: null,
        source: 'on-chain',
        error: error instanceof Error ? error.message : 'Unable to decode on-chain metadata',
      }
    }
  }

  const candidates = tokenUri.startsWith('ipfs://')
    ? ipfsGatewayUrls(tokenUri)
    : /^https?:\/\//i.test(tokenUri)
      ? [tokenUri]
      : []

  if (candidates.length === 0) {
    return { metadata: null, source: 'none', error: `Unsupported token URI scheme: ${tokenUri.slice(0, 24)}` }
  }

  let lastError = 'All gateways failed'
  for (const candidate of candidates) {
    try {
      const metadata = normalizeMetadata(await fetchJson(candidate))
      if (!metadata) throw new Error('Metadata document has no usable fields')
      return {
        metadata,
        source: tokenUri.startsWith('ipfs://') ? 'ipfs' : 'http',
        resolvedFrom: candidate,
      }
    } catch (error) {
      lastError = error instanceof Error ? error.message : 'Gateway request failed'
    }
  }

  return { metadata: null, source: tokenUri.startsWith('ipfs://') ? 'ipfs' : 'http', error: lastError }
}

export function useNftMetadata(tokenUri?: string) {
  const query = useQuery({
    queryKey: ['nft-metadata', tokenUri],
    queryFn: () => loadNftMetadata(tokenUri ?? ''),
    enabled: Boolean(tokenUri),
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: Number.POSITIVE_INFINITY,
    retry: 0,
  })

  const metadata = query.data?.metadata ?? null

  return {
    metadata,
    imageSources: resolveMediaSources(metadata?.image),
    resolvedFrom: query.data?.resolvedFrom,
    source: query.data?.source,
    metadataError: query.data?.error,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: () => void query.refetch(),
  }
}
