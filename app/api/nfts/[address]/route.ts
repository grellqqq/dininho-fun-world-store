import { NextResponse } from "next/server"
import { ethers } from "ethers"
import { CONTRACTS } from "@/lib/constants"

// Simple ERC721 ABI for balanceOf and tokenOfOwnerByIndex
const ERC721_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function tokenOfOwnerByIndex(address owner, uint256 index) view returns (uint256)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function name() view returns (string)",
]

interface CacheEntry {
  data: any[]
  timestamp: number
}

const nftCache = new Map<string, CacheEntry>()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

function convertIpfsUrl(url: string): string {
  if (url.startsWith("ipfs://")) {
    const cid = url.replace("ipfs://", "")
    return `https://ipfs.io/ipfs/${cid}`
  }
  return url
}

function getRpcUrl(chain: "arbitrum" | "ronin"): string {
  if (chain === "arbitrum") {
    return process.env.ARBITRUM_RPC || "https://arb1.arbitrum.io/rpc"
  }
  return process.env.RONIN_RPC || "https://api.roninchain.com/rpc"
}

export async function GET(request: Request, { params }: { params: { address: string } }) {
  const { searchParams } = new URL(request.url)
  const chain = searchParams.get("chain") || "arbitrum"

  try {
    const cacheKey = `${params.address}-${chain}`
    const cached = nftCache.get(cacheKey)

    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      console.log("[v0] Returning cached NFTs for", params.address, "on", chain)
      return NextResponse.json({ nfts: cached.data })
    }

    const nfts = await fetchNFTsFromChain(params.address, chain as "arbitrum" | "ronin")

    nftCache.set(cacheKey, {
      data: nfts,
      timestamp: Date.now(),
    })

    return NextResponse.json({ nfts })
  } catch (error) {
    console.error("Failed to fetch NFTs:", error)
    return NextResponse.json({ error: "Failed to fetch NFTs" }, { status: 500 })
  }
}

async function fetchNFTsFromChain(address: string, chain: "arbitrum" | "ronin"): Promise<any[]> {
  try {
    if (!address || !ethers.isAddress(address)) {
      console.log("[v0] Invalid address provided:", address)
      return []
    }

    const rpcUrl = getRpcUrl(chain)
    const provider = new ethers.JsonRpcProvider(rpcUrl)
    const contractAddress = chain === "arbitrum" ? CONTRACTS.ARBITRUM.NFT : CONTRACTS.RONIN.NFT

    if (!contractAddress || !ethers.isAddress(contractAddress)) {
      console.log("[v0] Invalid contract address for chain:", chain, contractAddress)
      return []
    }

    const contract = new ethers.Contract(contractAddress, ERC721_ABI, provider)

    const retryWithBackoff = async (fn: () => Promise<any>, maxRetries = 3): Promise<any> => {
      for (let i = 0; i < maxRetries; i++) {
        try {
          return await fn()
        } catch (error: any) {
          if (i === maxRetries - 1) throw error

          // Check for rate limit errors
          if (error.code === "CALL_EXCEPTION" || error.message?.includes("rate limit")) {
            const delay = Math.pow(2, i) * 1000 // Exponential backoff
            console.log(`[v0] Rate limited, retrying in ${delay}ms...`)
            await new Promise((resolve) => setTimeout(resolve, delay))
          } else {
            throw error
          }
        }
      }
    }

    // Get balance with retry
    const balance = await retryWithBackoff(() => contract.balanceOf(address))
    const balanceNumber = Number(balance)

    console.log("[v0] NFT balance for", address, "on", chain, ":", balanceNumber)

    if (balanceNumber === 0) {
      return []
    }

    // Fetch token IDs (limit to first 50 for performance)
    const maxTokens = Math.min(balanceNumber, 50)
    const tokenIds = []

    for (let i = 0; i < maxTokens; i++) {
      try {
        const tokenId = await retryWithBackoff(() => contract.tokenOfOwnerByIndex(address, i))
        tokenIds.push(tokenId.toString())
      } catch (error) {
        console.error(`Failed to get token at index ${i}:`, error)
        break
      }
    }

    // Fetch metadata for each token
    const nfts = []
    for (const tokenId of tokenIds) {
      try {
        const tokenURI = await retryWithBackoff(() => contract.tokenURI(tokenId))

        // Fetch metadata from URI
        let metadata = {
          name: `Dininho NFT #${tokenId}`,
          description: "A unique Dininho Fun World collectible",
          image: `/placeholder.svg?height=300&width=300&query=Dininho NFT ${tokenId}`,
          attributes: [],
        }

        if (tokenURI) {
          try {
            const httpUrl = convertIpfsUrl(tokenURI)

            const controller = new AbortController()
            const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

            const response = await fetch(httpUrl, {
              signal: controller.signal,
              headers: {
                Accept: "application/json",
                "User-Agent": "Dininho-Store/1.0",
              },
            })

            clearTimeout(timeoutId)

            if (response.ok) {
              const fetchedMetadata = await response.json()

              if (fetchedMetadata.image) {
                fetchedMetadata.image = convertIpfsUrl(fetchedMetadata.image)
              }

              metadata = { ...metadata, ...fetchedMetadata }
            }
          } catch (error) {
            console.error(`Failed to fetch metadata for token ${tokenId}:`, error)
          }
        }

        nfts.push({
          tokenId,
          name: metadata.name,
          description: metadata.description,
          image: metadata.image,
          attributes: metadata.attributes || [],
          contract: contractAddress,
          chain,
        })
      } catch (error) {
        console.error(`Failed to process token ${tokenId}:`, error)
      }
    }

    return nfts
  } catch (error) {
    console.log("[v0] Failed to fetch NFTs from", chain, ":", error)
    return []
  }
}
