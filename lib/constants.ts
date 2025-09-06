// Contract addresses
export const CONTRACTS = {
  ARBITRUM: {
    NFT: process.env.ARBITRUM_NFT_CONTRACT || "0x0C5805Bc1cd8ac2479141B1D914e72ac17a37B94",
  },
  RONIN: {
    NFT: process.env.RONIN_NFT_CONTRACT || "0x0c5805bc1cd8ac2479141b1d914e72ac17a37b94",
  },
} as const

// Chain configurations
export const CHAINS = {
  ARBITRUM: {
    id: 42161,
    name: "Arbitrum One",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrls: ["https://arb1.arbitrum.io/rpc"],
    blockExplorers: [{ name: "Arbiscan", url: "https://arbiscan.io" }],
  },
  RONIN: {
    id: 2020,
    name: "Ronin",
    nativeCurrency: { name: "Ronin", symbol: "RON", decimals: 18 },
    rpcUrls: ["https://api.roninchain.com/rpc"],
    blockExplorers: [{ name: "Ronin Explorer", url: "https://explorer.roninchain.com" }],
  },
} as const

// Supported tokens
export const TOKENS = {
  ETH: { symbol: "ETH", decimals: 18, native: true, chains: ["arbitrum"] },
  RON: { symbol: "RON", decimals: 18, native: true, chains: ["ronin"] },
  USDT: { symbol: "USDT", decimals: 6, native: false, chains: ["arbitrum", "ronin"] },
  USDC: { symbol: "USDC", decimals: 6, native: false, chains: ["arbitrum", "ronin"] },
  RONKE: { symbol: "RONKE", decimals: 18, native: false, chains: ["ronin"] },
  RAWR: { symbol: "RAWR", decimals: 18, native: false, chains: ["arbitrum"] },
} as const

// OpenSea collection URLs
export const OPENSEA_COLLECTIONS = {
  ARBITRUM: "https://opensea.io/collection/dininhofunworlditems",
  RONIN: "https://opensea.io/collection/dininhoitems-ronin",
} as const
