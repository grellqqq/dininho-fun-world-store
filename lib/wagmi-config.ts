import { createConfig, http } from "wagmi"
import { arbitrum } from "wagmi/chains"
import { metaMask, walletConnect } from "wagmi/connectors"

// Custom Ronin chain configuration
export const ronin = {
  id: 2020,
  name: "Ronin",
  nativeCurrency: {
    decimals: 18,
    name: "Ronin",
    symbol: "RON",
  },
  rpcUrls: {
    default: {
      http: ["https://api.roninchain.com/rpc"],
    },
  },
  blockExplorers: {
    default: { name: "Ronin Explorer", url: "https://explorer.roninchain.com" },
  },
} as const

export const config = createConfig({
  chains: [arbitrum],
  connectors: [
    metaMask(),
    walletConnect({
      projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "demo-project-id",
    }),
  ],
  transports: {
    [arbitrum.id]: http(),
  },
})
