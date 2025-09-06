"use client"

import { WagmiProvider } from "wagmi"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { config } from "@/lib/wagmi-config"
import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { useAccount, useConnect, useDisconnect } from "wagmi"

// Ronin wallet context
interface RoninWalletState {
  address: string | null
  isConnected: boolean
  chainId: number | null
}

interface WalletContextType {
  // EVM wallet state (handled by wagmi)
  evmConnected: boolean
  evmAddress: string | null
  connectEVM: () => Promise<void>
  disconnectEVM: () => void

  // Ronin wallet state
  ronin: RoninWalletState
  connectRonin: () => Promise<void>
  disconnectRonin: () => void

  // Active wallet
  activeWallet: "evm" | "ronin" | null
  setActiveWallet: (wallet: "evm" | "ronin" | null) => void
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

const queryClient = new QueryClient()

function WalletProviderInner({ children }: { children: ReactNode }) {
  const { address: evmAddress, isConnected: evmConnected } = useAccount()
  const { connect, connectors } = useConnect()
  const { disconnect } = useDisconnect()

  const [roninState, setRoninState] = useState<RoninWalletState>({
    address: null,
    isConnected: false,
    chainId: null,
  })
  const [activeWallet, setActiveWallet] = useState<"evm" | "ronin" | null>(null)

  // Initialize Ronin wallet connection
  useEffect(() => {
    const initRonin = async () => {
      try {
        if (typeof window !== "undefined" && (window as any).ronin?.request) {
          const ronin = (window as any).ronin

          // Check if already connected
          const accounts = await ronin.request({ method: "eth_accounts" })
          if (accounts && accounts.length > 0) {
            setRoninState({
              address: accounts[0],
              isConnected: true,
              chainId: 2020,
            })
          }
        }
      } catch (error) {
        console.log("[v0] Ronin wallet not available or not connected:", error)
        // Don't throw error, just log it
      }
    }

    initRonin()
  }, [])

  const connectEVM = async () => {
    try {
      const injectedConnector = connectors.find((c) => c.id === "injected")
      if (injectedConnector) {
        await connect({ connector: injectedConnector })
        setActiveWallet("evm")
      } else {
        alert("MetaMask not detected. Please install MetaMask to connect.")
        window.open("https://metamask.io/", "_blank")
      }
    } catch (error) {
      console.log("[v0] Failed to connect EVM wallet:", error)
      alert("Failed to connect to MetaMask. Please make sure it's unlocked and try again.")
    }
  }

  const disconnectEVM = () => {
    disconnect()
    if (activeWallet === "evm") {
      setActiveWallet(null)
    }
  }

  const connectRonin = async () => {
    try {
      if (typeof window !== "undefined" && (window as any).ronin?.request) {
        const ronin = (window as any).ronin
        const accounts = await ronin.request({ method: "eth_requestAccounts" })

        if (accounts && accounts.length > 0) {
          setRoninState({
            address: accounts[0],
            isConnected: true,
            chainId: 2020,
          })
          setActiveWallet("ronin")
        }
      } else {
        alert("Ronin Wallet not detected. Please install it from wallet.roninchain.com")
        window.open("https://wallet.roninchain.com/", "_blank")
      }
    } catch (error) {
      console.log("[v0] Failed to connect Ronin wallet:", error)
      alert("Failed to connect to Ronin wallet. Please make sure it's unlocked and try again.")
    }
  }

  const disconnectRonin = () => {
    setRoninState({
      address: null,
      isConnected: false,
      chainId: null,
    })
    if (activeWallet === "ronin") {
      setActiveWallet(null)
    }
  }

  const contextValue: WalletContextType = {
    evmConnected,
    evmAddress: evmAddress || null,
    connectEVM,
    disconnectEVM,
    ronin: roninState,
    connectRonin,
    disconnectRonin,
    activeWallet,
    setActiveWallet,
  }

  return <WalletContext.Provider value={contextValue}>{children}</WalletContext.Provider>
}

export function WalletProvider({ children }: { children: ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <WalletProviderInner>{children}</WalletProviderInner>
      </QueryClientProvider>
    </WagmiProvider>
  )
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider")
  }
  return context
}
