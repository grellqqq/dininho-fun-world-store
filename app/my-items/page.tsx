"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useWallet } from "@/components/providers/wallet-provider"
import { ExternalLink, Package, Wallet } from "lucide-react"
import Link from "next/link"

interface NFT {
  tokenId: string
  name: string
  description: string
  image: string
  attributes: Array<{ trait_type: string; value: string }>
  contract: string
  chain: "arbitrum" | "ronin"
}

export default function MyItemsPage() {
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])

  const { evmConnected, evmAddress, ronin, activeWallet, connectEVM, connectRonin } = useWallet()

  const isConnected = activeWallet === "evm" ? evmConnected : ronin.isConnected
  const address = activeWallet === "evm" ? evmAddress : ronin.address

  const [nfts, setNfts] = useState<NFT[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedChain, setSelectedChain] = useState<"arbitrum" | "ronin">("arbitrum")

  const getOpenSeaUrl = (nft: NFT) => {
    const baseUrl = nft.chain === "arbitrum" ? "https://opensea.io/assets/arbitrum" : "https://opensea.io/assets/ronin"
    return `${baseUrl}/${nft.contract}/${nft.tokenId}`
  }

  useEffect(() => {
    if (isConnected && address) {
      fetchNFTs()
    }
  }, [isConnected, address, selectedChain])

  const fetchNFTs = async () => {
    if (!address) return

    setLoading(true)
    try {
      const response = await fetch(`/api/nfts/${address}?chain=${selectedChain}`)
      const data = await response.json()
      setNfts(data.nfts || [])
    } catch (error) {
      console.error("Failed to fetch NFTs:", error)
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) {
    return <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600 flex items-center justify-center">
      <div className="text-white">Loading...</div>
    </div>
  }

  if (!isConnected) {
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
                <Link href="/my-items" className="text-white hover:text-purple-200 transition-colors font-bold">
                  My Items
                </Link>
              </nav>
              <div className="flex items-center gap-3">
                <Button variant="outline" className="text-white border-white/30 hover:bg-white/10 bg-transparent">
                  Switch Chain
                </Button>
                <Button onClick={connectEVM} className="bg-purple-600 hover:bg-purple-700">
                  Connect Wallet
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-20 text-center">
          <Wallet className="w-16 h-16 text-white/50 mx-auto mb-6" />
          <h1 className="text-4xl font-bold text-white mb-4">Connect Your Wallet</h1>
          <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">
            Connect your wallet to view your Dininho Fun World NFTs and collectibles
          </p>
          <Button onClick={connectEVM} className="bg-purple-600 hover:bg-purple-700">
            Connect Wallet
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
              <Link href="/my-items" className="text-white hover:text-purple-200 transition-colors font-bold">
                My Items
              </Link>
            </nav>
            <div className="flex items-center gap-3">
              <Button variant="outline" className="text-white border-white/30 hover:bg-white/10 bg-transparent">
                Switch Chain
              </Button>
              <Button className="bg-purple-600 hover:bg-purple-700">
                Connected: {address?.slice(0, 6)}...{address?.slice(-4)}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
            <Package className="inline-block w-8 h-8 mr-2" />
            My Collection
          </h1>
          <p className="text-xl text-purple-100 max-w-2xl mx-auto">Your Dininho Fun World NFTs and collectibles</p>
        </div>

        {/* Chain Tabs */}
        <Tabs
          value={selectedChain}
          onValueChange={(value) => setSelectedChain(value as "arbitrum" | "ronin")}
          className="mb-8"
        >
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 bg-white/10 backdrop-blur-sm">
            <TabsTrigger value="arbitrum" className="data-[state=active]:bg-white/20">
              Arbitrum One
            </TabsTrigger>
            <TabsTrigger value="ronin" className="data-[state=active]:bg-white/20">
              Ronin
            </TabsTrigger>
          </TabsList>

          <TabsContent value={selectedChain} className="mt-8">
            {loading ? (
              <div className="text-center py-16">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                <p className="text-white">Loading your NFTs...</p>
              </div>
            ) : nfts.length === 0 ? (
              <div className="text-center py-16">
                <Package className="w-16 h-16 text-white/50 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-white mb-2">No NFTs Found</h3>
                <p className="text-purple-100 mb-6">
                  You don't have any Dininho Fun World NFTs on {selectedChain === "arbitrum" ? "Arbitrum One" : "Ronin"}{" "}
                  yet.
                </p>
                <Button asChild className="bg-purple-600 hover:bg-purple-700">
                  <Link href="/store?type=nft">Browse NFTs</Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {nfts.map((nft) => (
                  <NFTCard key={`${nft.contract}-${nft.tokenId}`} nft={nft} getOpenSeaUrl={getOpenSeaUrl} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function NFTCard({ nft, getOpenSeaUrl }: { nft: NFT; getOpenSeaUrl: (nft: NFT) => string }) {
  return (
    <Card className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/20 transition-all duration-300 group">
      <CardHeader className="p-0">
        <div className="relative overflow-hidden rounded-t-lg">
          <img
            src={nft.image || "/placeholder.svg"}
            alt={nft.name}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-2 right-2">
            <Badge variant="outline" className="bg-black/50 text-white border-white/30">
              #{nft.tokenId}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <CardTitle className="text-white mb-2 line-clamp-1">{nft.name}</CardTitle>
        <CardDescription className="text-purple-100 mb-4 line-clamp-2">{nft.description}</CardDescription>

        {nft.attributes.length > 0 && (
          <div className="mb-4">
            <div className="text-sm text-purple-200 mb-2">Attributes</div>
            <div className="flex flex-wrap gap-1">
              {nft.attributes.slice(0, 3).map((attr, index) => (
                <Badge key={index} variant="secondary" className="text-xs bg-purple-600/50 text-white">
                  {attr.trait_type}: {attr.value}
                </Badge>
              ))}
              {nft.attributes.length > 3 && (
                <Badge variant="secondary" className="text-xs bg-purple-600/50 text-white">
                  +{nft.attributes.length - 3} more
                </Badge>
              )}
            </div>
          </div>
        )}

        <Button
          onClick={() => window.open(getOpenSeaUrl(nft), "_blank")}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white"
          size="sm"
        >
          <ExternalLink className="w-4 h-4 mr-2" />
          View on OpenSea
        </Button>
      </CardContent>
    </Card>
  )
}
