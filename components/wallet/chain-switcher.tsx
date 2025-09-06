"use client"

import { useState } from "react"
import { useAccount, useSwitchChain } from "wagmi"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useWallet } from "@/components/providers/wallet-provider"
import { ChevronDown, AlertCircle } from "lucide-react"
import { arbitrum } from "wagmi/chains"

const SUPPORTED_CHAINS = [
  { id: arbitrum.id, name: "Arbitrum One", type: "evm" as const },
  { id: 2020, name: "Ronin", type: "ronin" as const },
]

export function ChainSwitcher() {
  const { chainId } = useAccount()
  const { switchChain } = useSwitchChain()
  const { activeWallet, ronin, connectRonin } = useWallet()
  const [isLoading, setIsLoading] = useState(false)

  const getCurrentChain = () => {
    if (activeWallet === "evm" && chainId) {
      return SUPPORTED_CHAINS.find((chain) => chain.id === chainId && chain.type === "evm")
    }
    if (activeWallet === "ronin" && ronin.isConnected) {
      return SUPPORTED_CHAINS.find((chain) => chain.type === "ronin")
    }
    return null
  }

  const handleChainSwitch = async (targetChain: (typeof SUPPORTED_CHAINS)[0]) => {
    setIsLoading(true)
    try {
      if (targetChain.type === "evm" && activeWallet === "evm") {
        await switchChain({ chainId: targetChain.id })
      } else if (targetChain.type === "ronin") {
        if (!ronin.isConnected) {
          await connectRonin()
        }
      }
    } catch (error) {
      console.error("Failed to switch chain:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const currentChain = getCurrentChain()
  const isWrongChain = activeWallet === "evm" && chainId && chainId !== arbitrum.id

  if (!activeWallet) {
    return null
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={`${isWrongChain ? "border-red-500 text-red-600" : ""}`}
          disabled={isLoading}
        >
          {isWrongChain && <AlertCircle className="w-4 h-4 mr-2" />}
          {currentChain?.name || "Unknown Chain"}
          <ChevronDown className="w-4 h-4 ml-2" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {SUPPORTED_CHAINS.map((chain) => (
          <DropdownMenuItem
            key={chain.id}
            onClick={() => handleChainSwitch(chain)}
            className={currentChain?.id === chain.id ? "bg-accent" : ""}
          >
            <div className="flex items-center">
              <div className={`w-2 h-2 rounded-full mr-2 ${chain.type === "evm" ? "bg-blue-500" : "bg-purple-500"}`} />
              {chain.name}
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
