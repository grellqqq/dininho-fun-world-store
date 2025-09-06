"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

// Ronin wallet context
interface RoninWalletState {
  address: string | null
  isConnected: boolean
  chainId: number | null
}

interface WalletContextType {
  // EVM wallet state (simplified)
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

export function WalletProvider({ children }: { children: ReactNode }) {
  const [roninState, setRoninState] = useState<RoninWalletState>({
    address: null,
    isConnected: false,
    chainId: null,
  })
  const [evmState, setEvmState] = useState({
    address: null as string | null,
    isConnected: false,
  })
  const [activeWallet, setActiveWallet] = useState<"evm" | "ronin" | null>(null)

  const connectEVM = async () => {
    try {
      if (typeof window !== "undefined" && (window as any).ethereum) {
        const ethereum = (window as any).ethereum
        const accounts = await ethereum.request({ method: "eth_requestAccounts" })

        if (accounts && accounts.length > 0) {
          setEvmState({
            address: accounts[0],
            isConnected: true,
          })
          setActiveWallet("evm")
        }
      } else {
        alert("MetaMask not detected. Please install MetaMask.")
      }
    } catch (error) {
      console.log("[v0] Failed to connect EVM wallet:", error)
      alert("Failed to connect to MetaMask. Please try again.")
    }
  }

  const disconnectEVM = () => {
    setEvmState({
      address: null,
      isConnected: false,
    })
    if (activeWallet === "evm") {
      setActiveWallet(null)
    }
  }

  // Initialize Ronin wallet connection
  useEffect(() => {
    const initRonin = async () => {
      try {
        if (typeof window !== "undefined" && (window as any).ronin?.request) {
          const ronin = (window as any).ronin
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
        console.log("[v0] Ronin wallet not available:", error)
      }
    }

    initRonin()
  }, [])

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
      alert("Failed to connect to Ronin wallet. Please try again.")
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
    evmConnected: evmState.isConnected,
    evmAddress: evmState.address,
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

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider")
  }
  return context
}

// Export alias for backward compatibility
export { WalletProvider as WalletProviderMinimal }
