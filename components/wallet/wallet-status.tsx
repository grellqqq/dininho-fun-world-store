"use client"

import { useAccount, useBalance } from "wagmi"
import { useWallet } from "@/components/providers/wallet-provider"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Wallet, Copy, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

export function WalletStatus() {
  const { address, chainId } = useAccount()
  const { data: balance } = useBalance({ address })
  const { activeWallet, ronin } = useWallet()
  const [copied, setCopied] = useState(false)

  const getWalletInfo = () => {
    if (activeWallet === "evm" && address) {
      return {
        address,
        chainName: chainId === 42161 ? "Arbitrum One" : "Unknown",
        balance: balance ? `${Number.parseFloat(balance.formatted).toFixed(4)} ${balance.symbol}` : "0 ETH",
        explorerUrl: `https://arbiscan.io/address/${address}`,
      }
    }
    if (activeWallet === "ronin" && ronin.address) {
      return {
        address: ronin.address,
        chainName: "Ronin",
        balance: "0 RON", // TODO: Implement Ronin balance fetching
        explorerUrl: `https://explorer.roninchain.com/address/${ronin.address}`,
      }
    }
    return null
  }

  const walletInfo = getWalletInfo()

  if (!walletInfo) {
    return null
  }

  const copyAddress = async () => {
    await navigator.clipboard.writeText(walletInfo.address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card className="w-full max-w-md">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Wallet className="w-4 h-4" />
            <span className="font-medium">Wallet Connected</span>
          </div>
          <Badge variant="secondary">{walletInfo.chainName}</Badge>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Address:</span>
            <div className="flex items-center gap-1">
              <span className="text-sm font-mono">
                {`${walletInfo.address.slice(0, 6)}...${walletInfo.address.slice(-4)}`}
              </span>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={copyAddress}>
                <Copy className="w-3 h-3" />
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Balance:</span>
            <span className="text-sm font-medium">{walletInfo.balance}</span>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="w-full mt-3 bg-transparent"
            onClick={() => window.open(walletInfo.explorerUrl, "_blank")}
          >
            View on Explorer
            <ExternalLink className="w-3 h-3 ml-1" />
          </Button>
        </div>

        {copied && <div className="text-xs text-green-600 mt-2">Address copied!</div>}
      </CardContent>
    </Card>
  )
}
