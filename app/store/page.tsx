"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, ShoppingCart, Sparkles, Wallet } from "lucide-react"
import Link from "next/link"
import { CartButton } from "@/components/cart/cart-button"
import { useCart } from "@/lib/cart"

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
  supportedChains: string[]
  isLive: boolean
}

export default function StorePage() {
  const searchParams = useSearchParams()
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState<string>(searchParams?.get("type") || "all")
  const [selectedChain, setSelectedChain] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("newest")
  const { addItem } = useCart()

  useEffect(() => {
    fetchItems()
  }, [])

  const fetchItems = async () => {
    try {
      const response = await fetch("/api/items")
      const data = await response.json()
      setItems(data.items || [])
    } catch (error) {
      console.error("Failed to fetch items:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = selectedType === "all" || item.type === selectedType.toUpperCase()
    const matchesChain = selectedChain === "all" || item.supportedChains.includes(selectedChain)
    const isLive = item.isLive

    return matchesSearch && matchesType && matchesChain && isLive
  })

  const sortedItems = [...filteredItems].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return Number.parseFloat(a.price) - Number.parseFloat(b.price)
      case "price-high":
        return Number.parseFloat(b.price) - Number.parseFloat(a.price)
      case "name":
        return a.title.localeCompare(b.title)
      default:
        return 0 // newest - would need createdAt field
    }
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600">
        <div className="container mx-auto px-4 py-20">
          <div className="text-center text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
            <p>Loading store items...</p>
          </div>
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
              <Link href="/store" className="text-white hover:text-purple-200 transition-colors font-bold">
                Store
              </Link>
              <Link href="/my-items" className="text-white hover:text-purple-200 transition-colors">
                My Items
              </Link>
            </nav>
            <div className="flex items-center gap-3">
              <CartButton />
              <Button variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20">
                Arbitrum One
              </Button>
              <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                <Wallet className="w-4 h-4 mr-2" />
                Connect Wallet
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Store Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
            <Sparkles className="inline-block w-8 h-8 mr-2" />
            Dininho Store
          </h1>
          <p className="text-xl text-purple-100 max-w-2xl mx-auto">
            Discover exclusive NFTs and merchandise from the Dininho Fun World universe
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/20 border-white/30 text-white placeholder:text-gray-300"
              />
            </div>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="bg-white/20 border-white/30 text-white">
                <SelectValue placeholder="Item Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Items</SelectItem>
                <SelectItem value="nft">NFTs</SelectItem>
                <SelectItem value="merch">Merchandise</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedChain} onValueChange={setSelectedChain}>
              <SelectTrigger className="bg-white/20 border-white/30 text-white">
                <SelectValue placeholder="Blockchain" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Chains</SelectItem>
                <SelectItem value="arbitrum">Arbitrum One</SelectItem>
                <SelectItem value="ronin">Ronin</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="bg-white/20 border-white/30 text-white">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="name">Name A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Items Grid */}
        {sortedItems.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingCart className="w-16 h-16 text-white/50 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">No items found</h3>
            <p className="text-purple-100">Try adjusting your filters or check back later for new items!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sortedItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function ItemCard({ item }: { item: Item }) {
  const { addItem } = useCart()
  const isNFT = item.type === "NFT"
  const isMerch = item.type === "MERCH"
  const hasLimitedSupply = item.supply && item.remaining !== undefined

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    if (isMerch) {
      addItem({
        id: item.id,
        title: item.title,
        price: item.price,
        currency: item.currency,
        imageUrl: item.imageUrl,
        type: "MERCH",
      })
    }
  }

  return (
    <Card className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/20 transition-all duration-300 group">
      <CardHeader className="p-0">
        <div className="relative overflow-hidden rounded-t-lg">
          <img
            src={item.imageUrl || `/placeholder.svg?height=200&width=300&query=${item.title} ${item.type}`}
            alt={item.title}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-2 left-2">
            <Badge variant={isNFT ? "default" : "secondary"} className={isNFT ? "bg-purple-600" : "bg-green-600"}>
              {item.type}
            </Badge>
          </div>
          <div className="absolute top-2 right-2 flex gap-1">
            {item.supportedChains.map((chain) => (
              <Badge key={chain} variant="outline" className="text-xs bg-black/50 text-white border-white/30">
                {chain === "arbitrum" ? "ARB" : "RON"}
              </Badge>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <CardTitle className="text-white mb-2 line-clamp-1">{item.title}</CardTitle>
        <CardDescription className="text-purple-100 mb-4 line-clamp-2">{item.description}</CardDescription>

        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-2xl font-bold text-white">
              {item.price} {item.currency}
            </div>
            {hasLimitedSupply && (
              <div className="text-sm text-purple-200">
                {item.remaining}/{item.supply} left
              </div>
            )}
          </div>
        </div>

        {isMerch ? (
          <div className="flex gap-2">
            <Button onClick={handleAddToCart} className="flex-1 bg-green-600 hover:bg-green-700 text-white" size="sm">
              Add to Cart
            </Button>
            <Button asChild variant="outline" className="flex-1 bg-white/10 border-white/30 text-white" size="sm">
              <Link href={`/store/${item.id}`}>View Details</Link>
            </Button>
          </div>
        ) : (
          <Button asChild className="w-full bg-purple-600 hover:bg-purple-700 text-white">
            <Link href={`/store/${item.id}`}>Mint NFT</Link>
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
