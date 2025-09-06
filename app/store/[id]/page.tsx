"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { WalletConnectButton } from "@/components/wallet/wallet-connect-button"
import { ChainSwitcher } from "@/components/wallet/chain-switcher"
import { PurchaseModal } from "@/components/purchase/purchase-modal"
import { useWallet } from "@/components/providers/wallet-provider"
import { useAccount } from "wagmi"
import { ArrowLeft, ExternalLink, Minus, Plus, ShoppingCart, AlertTriangle } from "lucide-react"
import Link from "next/link"

interface Item {
  id: string
  title: string
  description: string
  type: "NFT" | "MERCH"
  price: string
  currency: string
  supply?: number
  remaining?: number
  imageUrl?: string
  metadataUri?: string
  supportedChains: string[]
  arbitrumContract?: string
  roninContract?: string
  isLive: boolean
}

export default function ItemDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { activeWallet, ronin } = useWallet()
  const { address, chainId } = useAccount()
  const [item, setItem] = useState<Item | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedChain, setSelectedChain] = useState<string>("")
  const [showPurchaseModal, setShowPurchaseModal] = useState(false)
  const [purchaseError, setPurchaseError] = useState<string | null>(null)

  useEffect(() => {
    if (params?.id) {
      fetchItem(params.id as string)
    }
  }, [params?.id])

  const fetchItem = async (id: string) => {
    try {
      const response = await fetch(`/api/items/${id}`)
      const data = await response.json()
      setItem(data.item)
      if (data.item?.supportedChains?.length > 0) {
        setSelectedChain(data.item.supportedChains[0])
      }
    } catch (error) {
      console.error("Failed to fetch item:", error)
    } finally {
      setLoading(false)
    }
  }

  const validatePurchase = (): string | null => {
    if (!item) return "Item not found"
    if (!item.isLive) return "Item is not available for purchase"
    if (item.remaining !== undefined && item.remaining < quantity) {
      return `Only ${item.remaining} items remaining`
    }

    // Check wallet connection
    const isWalletConnected = (activeWallet === "evm" && address) || (activeWallet === "ronin" && ronin.isConnected)
    if (!isWalletConnected) return "Please connect your wallet"

    // Check chain compatibility
    if (selectedChain === "arbitrum" && activeWallet !== "evm") {
      return "Please connect an EVM wallet for Arbitrum purchases"
    }
    if (selectedChain === "ronin" && activeWallet !== "ronin") {
      return "Please connect Ronin wallet for Ronin purchases"
    }

    // Check if on correct chain for EVM
    if (activeWallet === "evm" && selectedChain === "arbitrum" && chainId !== 42161) {
      return "Please switch to Arbitrum One network"
    }

    return null
  }

  const handlePurchase = async () => {
    const error = validatePurchase()
    if (error) {
      setPurchaseError(error)
      return
    }

    setPurchaseError(null)
    setShowPurchaseModal(true)
  }

  const handlePurchaseSuccess = (result: { txHash: string; tokenIds?: string[] }) => {
    console.log("Purchase successful:", result)

    // Update item remaining count if applicable
    if (item && item.remaining !== undefined) {
      setItem({
        ...item,
        remaining: item.remaining - quantity,
      })
    }

    // Reset quantity
    setQuantity(1)
  }

  const isWalletConnected = (activeWallet === "evm" && address) || (activeWallet === "ronin" && ronin.isConnected)
  const canPurchase = isWalletConnected && item?.isLive && (item?.remaining === undefined || item.remaining > 0)
  const totalPrice = item ? (Number.parseFloat(item.price) * quantity).toFixed(4) : "0"
  const validationError = validatePurchase()

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600">
        <div className="container mx-auto px-4 py-20">
          <div className="text-center text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
            <p>Loading item details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600">
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Item Not Found</h1>
          <p className="text-purple-100 mb-8">The item you're looking for doesn't exist or has been removed.</p>
          <Button asChild>
            <Link href="/store">Back to Store</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600">
      {/* Header */}
      <header className="border-b border-white/20 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <img
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/new_logo-export-Mm2KcB0X2AWzUlS51fTWm5N23Zyy8Z.png"
                alt="Dininho Fun World"
                className="h-12 pixel-perfect"
              />
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-white hover:text-purple-200 transition-colors">
                Home
              </Link>
              <Link href="/store" className="text-white hover:text-purple-200 transition-colors">
                Store
              </Link>
              <Link href="/my-items" className="text-white hover:text-purple-200 transition-colors">
                My Items
              </Link>
            </nav>
            <div className="flex items-center gap-3">
              <ChainSwitcher />
              <WalletConnectButton />
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button variant="ghost" asChild className="text-white hover:text-purple-200 mb-6">
          <Link href="/store">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Store
          </Link>
        </Button>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Item Image */}
          <div className="space-y-4">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardContent className="p-0">
                <img
                  src={item.imageUrl || `/placeholder.svg?height=500&width=500&query=${item.title} ${item.type}`}
                  alt={item.title}
                  className="w-full h-96 object-cover rounded-lg"
                />
              </CardContent>
            </Card>

            {item.type === "NFT" && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 bg-white/10 border-white/30 text-white">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Metadata
                </Button>
                <Button variant="outline" size="sm" className="flex-1 bg-white/10 border-white/30 text-white">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  OpenSea
                </Button>
              </div>
            )}
          </div>

          {/* Item Details */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge
                  variant={item.type === "NFT" ? "default" : "secondary"}
                  className={item.type === "NFT" ? "bg-purple-600" : "bg-green-600"}
                >
                  {item.type}
                </Badge>
                {item.supportedChains.map((chain) => (
                  <Badge key={chain} variant="outline" className="bg-black/50 text-white border-white/30">
                    {chain === "arbitrum" ? "Arbitrum One" : "Ronin"}
                  </Badge>
                ))}
              </div>
              <h1 className="text-4xl font-bold text-white mb-4">{item.title}</h1>
              <p className="text-lg text-purple-100">{item.description}</p>
            </div>

            {/* Supply Info */}
            {item.supply && (
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardContent className="p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-white">Supply</span>
                    <span className="text-white font-bold">
                      {item.remaining}/{item.supply} remaining
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Purchase Section */}
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Purchase Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Chain Selection */}
                {item.supportedChains.length > 1 && (
                  <div>
                    <label className="text-sm text-purple-200 mb-2 block">Select Chain</label>
                    <Select value={selectedChain} onValueChange={setSelectedChain}>
                      <SelectTrigger className="bg-white/20 border-white/30 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {item.supportedChains.map((chain) => (
                          <SelectItem key={chain} value={chain}>
                            {chain === "arbitrum" ? "Arbitrum One" : "Ronin"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Quantity Selection */}
                <div>
                  <label className="text-sm text-purple-200 mb-2 block">Quantity</label>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                      className="bg-white/20 border-white/30 text-white"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <Input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, Number.parseInt(e.target.value) || 1))}
                      className="w-20 text-center bg-white/20 border-white/30 text-white"
                      min="1"
                      max={item.remaining || 999}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setQuantity(quantity + 1)}
                      disabled={item.remaining !== undefined && quantity >= item.remaining}
                      className="bg-white/20 border-white/30 text-white"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Error Display */}
                {(purchaseError || validationError) && (
                  <div className="flex items-center gap-2 p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                    <span className="text-red-200 text-sm">{purchaseError || validationError}</span>
                  </div>
                )}

                {/* Price */}
                <div className="border-t border-white/20 pt-4">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-lg text-white">Total Price</span>
                    <span className="text-2xl font-bold text-white">
                      {totalPrice} {item.currency}
                    </span>
                  </div>

                  {!isWalletConnected ? (
                    <WalletConnectButton />
                  ) : (
                    <Button
                      onClick={handlePurchase}
                      disabled={!!validationError}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50"
                      size="lg"
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      {item.type === "NFT" ? "Mint NFT" : "Buy Now"}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Purchase Modal */}
      {item && (
        <PurchaseModal
          isOpen={showPurchaseModal}
          onClose={() => setShowPurchaseModal(false)}
          item={item}
          quantity={quantity}
          totalPrice={totalPrice}
          selectedChain={selectedChain}
          onSuccess={handlePurchaseSuccess}
        />
      )}
    </div>
  )
}
