"use client"

import { useState } from "react"
import { useAccount, useConnect, useDisconnect } from "wagmi"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useWallet } from "@/components/providers/wallet-provider"
import { Wallet, ExternalLink } from "lucide-react"

export function WalletConnectButton() {
  const [isOpen, setIsOpen] = useState(false)
  const { address, isConnected } = useAccount()
  const { connect, connectors, isPending } = useConnect()
  const { disconnect } = useDisconnect()
  const { ronin, connectRonin, disconnectRonin, activeWallet, setActiveWallet } = useWallet()

  const handleEvmConnect = (connector: any) => {
    connect({ connector })
    setActiveWallet("evm")
    setIsOpen(false)
  }

  const handleRoninConnect = async () => {
    await connectRonin()
    setIsOpen(false)
  }

  const handleDisconnect = () => {
    if (activeWallet === "evm") {
      disconnect()
    } else if (activeWallet === "ronin") {
      disconnectRonin()
    }
    setActiveWallet(null)
  }

  const getDisplayAddress = () => {
    if (activeWallet === "evm" && address) {
      return `${address.slice(0, 6)}...${address.slice(-4)}`
    }
    if (activeWallet === "ronin" && ronin.address) {
      return `${ronin.address.slice(0, 6)}...${ronin.address.slice(-4)}`
    }
    return null
  }

  const getChainName = () => {
    if (activeWallet === "evm") return "Arbitrum One"
    if (activeWallet === "ronin") return "Ronin"
    return null
  }

  if ((isConnected && activeWallet === "evm") || (ronin.isConnected && activeWallet === "ronin")) {
    return (
      <div className="flex items-center gap-2">
        <div className="text-sm">
          <div className="font-medium">{getDisplayAddress()}</div>
          <div className="text-xs text-muted-foreground">{getChainName()}</div>
        </div>
        <Button variant="outline" size="sm" onClick={handleDisconnect} className="text-xs bg-transparent">
          Disconnect
        </Button>
      </div>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="bg-purple-600 hover:bg-purple-700 text-white">
          <Wallet className="w-4 h-4 mr-2" />
          Connect Wallet
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Connect Your Wallet</DialogTitle>
          <DialogDescription>Choose a wallet to connect to Dininho Fun World Store</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {/* EVM Wallets */}
          <div>
            <h3 className="font-medium mb-2">Arbitrum One (EVM)</h3>
            <div className="space-y-2">
              {connectors.map((connector) => (
                <Button
                  key={connector.uid}
                  variant="outline"
                  className="w-full justify-start bg-transparent"
                  onClick={() => handleEvmConnect(connector)}
                  disabled={isPending}
                >
                  <img
                    src={`/abstract-geometric-shapes.png?height=24&width=24&query=${connector.name} wallet icon`}
                    alt={connector.name}
                    className="w-6 h-6 mr-3"
                  />
                  {connector.name}
                </Button>
              ))}
            </div>
          </div>

          {/* Ronin Wallet */}
          <div>
            <h3 className="font-medium mb-2">Ronin Network</h3>
            <Button variant="outline" className="w-full justify-start bg-transparent" onClick={handleRoninConnect}>
              <img src="/ronin-wallet-icon-blue.jpg" alt="Ronin Wallet" className="w-6 h-6 mr-3" />
              Ronin Wallet
            </Button>

            {typeof window !== "undefined" && !(window as any).ronin && (
              <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800 mb-2">Ronin Wallet not detected</p>
                <Button
                  variant="link"
                  size="sm"
                  className="p-0 h-auto text-blue-600"
                  onClick={() => window.open("https://wallet.roninchain.com/", "_blank")}
                >
                  Install Ronin Wallet
                  <ExternalLink className="w-3 h-3 ml-1" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
