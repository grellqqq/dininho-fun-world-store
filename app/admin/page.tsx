"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Plus, Upload, Eye, Package, ShoppingCart, AlertCircle } from "lucide-react"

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
  createdAt: string
}

interface Order {
  id: string
  walletAddress: string
  quantity: number
  totalPrice: string
  currency: string
  status: string
  customerName?: string
  customerEmail?: string
  shippingAddress?: string
  txHash?: string
  createdAt: string
}

export default function AdminDashboard() {
  const [apiKey, setApiKey] = useState("")
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [items, setItems] = useState<Item[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")

  // New item form state
  const [newItem, setNewItem] = useState({
    title: "",
    description: "",
    type: "NFT" as "NFT" | "MERCH",
    price: "",
    currency: "ETH",
    supply: "",
    imageFile: null as File | null,
    supportedChains: ["arbitrum"] as string[],
    arbitrumContract: "",
    roninContract: "",
  })

  const [uploadingImage, setUploadingImage] = useState(false)
  const [creatingItem, setCreatingItem] = useState(false)

  useEffect(() => {
    const savedApiKey = localStorage.getItem("admin-api-key")
    if (savedApiKey) {
      setApiKey(savedApiKey)
      validateAuth(savedApiKey)
    }
  }, [])

  const validateAuth = async (key: string) => {
    try {
      const response = await fetch("/api/admin/validate", {
        headers: { "x-api-key": key },
      })

      if (response.ok) {
        setIsAuthenticated(true)
        localStorage.setItem("admin-api-key", key)
        fetchData(key)
      } else {
        setIsAuthenticated(false)
        localStorage.removeItem("admin-api-key")
      }
    } catch (error) {
      console.error("Auth validation failed:", error)
      setIsAuthenticated(false)
    }
  }

  const fetchData = async (key: string) => {
    setLoading(true)
    try {
      // Fetch items
      const itemsResponse = await fetch("/api/admin/items", {
        headers: { "x-api-key": key },
      })
      if (itemsResponse.ok) {
        const itemsData = await itemsResponse.json()
        setItems(itemsData.items || [])
      }

      // Fetch orders
      const ordersResponse = await fetch("/api/admin/orders", {
        headers: { "x-api-key": key },
      })
      if (ordersResponse.ok) {
        const ordersData = await ordersResponse.json()
        setOrders(ordersData.orders || [])
      }
    } catch (error) {
      console.error("Failed to fetch data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = () => {
    validateAuth(apiKey)
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setApiKey("")
    localStorage.removeItem("admin-api-key")
  }

  const handleImageUpload = async (file: File): Promise<string> => {
    setUploadingImage(true)
    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "x-api-key": apiKey },
        body: formData,
      })

      const result = await response.json()
      if (result.success) {
        return result.imageUrl
      } else {
        throw new Error(result.error || "Upload failed")
      }
    } catch (error) {
      console.error("Image upload failed:", error)
      throw error
    } finally {
      setUploadingImage(false)
    }
  }

  const handleCreateItem = async () => {
    if (!newItem.title || !newItem.description || !newItem.price) {
      alert("Please fill in all required fields")
      return
    }

    setCreatingItem(true)
    try {
      let imageUrl = ""
      if (newItem.imageFile) {
        imageUrl = await handleImageUpload(newItem.imageFile)
      }

      const itemData = {
        title: newItem.title,
        description: newItem.description,
        type: newItem.type,
        price: newItem.price,
        currency: newItem.currency,
        supply: newItem.supply ? Number.parseInt(newItem.supply) : null,
        remaining: newItem.supply ? Number.parseInt(newItem.supply) : null,
        imageUrl,
        supportedChains: newItem.supportedChains,
        arbitrumContract: newItem.arbitrumContract || null,
        roninContract: newItem.roninContract || null,
        isLive: false,
      }

      const response = await fetch("/api/admin/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify(itemData),
      })

      const result = await response.json()
      if (result.success) {
        // Reset form
        setNewItem({
          title: "",
          description: "",
          type: "NFT",
          price: "",
          currency: "ETH",
          supply: "",
          imageFile: null,
          supportedChains: ["arbitrum"],
          arbitrumContract: "",
          roninContract: "",
        })

        // Refresh items
        fetchData(apiKey)
        alert("Item created successfully!")
      } else {
        throw new Error(result.error || "Failed to create item")
      }
    } catch (error) {
      console.error("Failed to create item:", error)
      alert("Failed to create item: " + (error as Error).message)
    } finally {
      setCreatingItem(false)
    }
  }

  const toggleItemVisibility = async (itemId: string, isLive: boolean) => {
    try {
      const response = await fetch(`/api/admin/items/${itemId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify({ isLive }),
      })

      if (response.ok) {
        setItems(items.map((item) => (item.id === itemId ? { ...item, isLive } : item)))
      }
    } catch (error) {
      console.error("Failed to update item:", error)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600 flex items-center justify-center">
        <Card className="w-full max-w-md bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader>
            <CardTitle className="text-white text-center">Admin Login</CardTitle>
            <CardDescription className="text-purple-100 text-center">
              Enter your API key to access the admin dashboard
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="apiKey" className="text-purple-200">
                API Key
              </Label>
              <Input
                id="apiKey"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
                placeholder="Enter admin API key"
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              />
            </div>
            <Button onClick={handleLogin} className="w-full bg-purple-600 hover:bg-purple-700">
              Login
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const stats = {
    totalItems: items.length,
    liveItems: items.filter((item) => item.isLive).length,
    totalOrders: orders.length,
    pendingOrders: orders.filter((order) => order.status === "PENDING").length,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600">
      {/* Header */}
      <header className="border-b border-white/20 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
            <Button onClick={handleLogout} variant="outline" className="bg-white/10 border-white/30 text-white">
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 bg-white/10 backdrop-blur-sm">
            <TabsTrigger value="overview" className="data-[state=active]:bg-white/20">
              Overview
            </TabsTrigger>
            <TabsTrigger value="items" className="data-[state=active]:bg-white/20">
              Items
            </TabsTrigger>
            <TabsTrigger value="orders" className="data-[state=active]:bg-white/20">
              Orders
            </TabsTrigger>
            <TabsTrigger value="create" className="data-[state=active]:bg-white/20">
              Create Item
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-200 text-sm">Total Items</p>
                      <p className="text-white text-2xl font-bold">{stats.totalItems}</p>
                    </div>
                    <Package className="w-8 h-8 text-purple-300" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-200 text-sm">Live Items</p>
                      <p className="text-white text-2xl font-bold">{stats.liveItems}</p>
                    </div>
                    <Eye className="w-8 h-8 text-green-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-200 text-sm">Total Orders</p>
                      <p className="text-white text-2xl font-bold">{stats.totalOrders}</p>
                    </div>
                    <ShoppingCart className="w-8 h-8 text-blue-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-200 text-sm">Pending Orders</p>
                      <p className="text-white text-2xl font-bold">{stats.pendingOrders}</p>
                    </div>
                    <AlertCircle className="w-8 h-8 text-yellow-400" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Orders */}
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Recent Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {orders.slice(0, 5).map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div>
                        <p className="text-white font-medium">
                          {order.customerName ||
                            `${order.walletAddress.slice(0, 6)}...${order.walletAddress.slice(-4)}`}
                        </p>
                        <p className="text-purple-200 text-sm">
                          {order.totalPrice} {order.currency} • {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge
                        variant={order.status === "PAID" ? "default" : "secondary"}
                        className={order.status === "PAID" ? "bg-green-600" : "bg-yellow-600"}
                      >
                        {order.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Items Tab */}
          <TabsContent value="items" className="space-y-6">
            <div className="grid gap-4">
              {items.map((item) => (
                <Card key={item.id} className="bg-white/10 backdrop-blur-sm border-white/20">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <img
                        src={item.imageUrl || `/placeholder.svg?height=80&width=80&query=${item.title}`}
                        alt={item.title}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-white font-bold">{item.title}</h3>
                          <Badge variant={item.type === "NFT" ? "default" : "secondary"}>{item.type}</Badge>
                          {item.supportedChains.map((chain) => (
                            <Badge key={chain} variant="outline" className="text-xs">
                              {chain === "arbitrum" ? "ARB" : "RON"}
                            </Badge>
                          ))}
                        </div>
                        <p className="text-purple-200 text-sm mb-2">{item.description}</p>
                        <div className="flex items-center gap-4">
                          <span className="text-white font-medium">
                            {item.price} {item.currency}
                          </span>
                          {item.supply && (
                            <span className="text-purple-200 text-sm">
                              {item.remaining}/{item.supply} remaining
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={item.isLive}
                          onCheckedChange={(checked) => toggleItemVisibility(item.id, checked)}
                        />
                        <span className="text-purple-200 text-sm">{item.isLive ? "Live" : "Hidden"}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <div className="grid gap-4">
              {orders.map((order) => (
                <Card key={order.id} className="bg-white/10 backdrop-blur-sm border-white/20">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className="text-white font-bold">Order #{order.id.slice(-8).toUpperCase()}</h3>
                          <Badge
                            variant={order.status === "PAID" ? "default" : "secondary"}
                            className={order.status === "PAID" ? "bg-green-600" : "bg-yellow-600"}
                          >
                            {order.status}
                          </Badge>
                        </div>
                        <p className="text-purple-200">
                          Customer:{" "}
                          {order.customerName ||
                            `${order.walletAddress.slice(0, 6)}...${order.walletAddress.slice(-4)}`}
                        </p>
                        {order.customerEmail && <p className="text-purple-200">Email: {order.customerEmail}</p>}
                        {order.shippingAddress && (
                          <p className="text-purple-200 text-sm whitespace-pre-line">
                            Shipping: {order.shippingAddress}
                          </p>
                        )}
                        <p className="text-white font-medium">
                          Total: {order.totalPrice} {order.currency}
                        </p>
                        {order.txHash && <p className="text-purple-200 text-sm font-mono">Tx: {order.txHash}</p>}
                      </div>
                      <div className="text-right">
                        <p className="text-purple-200 text-sm">{new Date(order.createdAt).toLocaleDateString()}</p>
                        <p className="text-purple-200 text-sm">Qty: {order.quantity}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Create Item Tab */}
          <TabsContent value="create" className="space-y-6">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Create New Item</CardTitle>
                <CardDescription className="text-purple-100">
                  Add a new NFT or merchandise item to the store
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label className="text-purple-200">Title *</Label>
                      <Input
                        value={newItem.title}
                        onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                        className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
                        placeholder="Item title"
                      />
                    </div>

                    <div>
                      <Label className="text-purple-200">Description *</Label>
                      <Textarea
                        value={newItem.description}
                        onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                        className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
                        placeholder="Item description"
                        rows={3}
                      />
                    </div>

                    <div>
                      <Label className="text-purple-200">Type *</Label>
                      <Select
                        value={newItem.type}
                        onValueChange={(value: "NFT" | "MERCH") => setNewItem({ ...newItem, type: value })}
                      >
                        <SelectTrigger className="bg-white/20 border-white/30 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="NFT">NFT</SelectItem>
                          <SelectItem value="MERCH">Merchandise</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-purple-200">Price *</Label>
                        <Input
                          value={newItem.price}
                          onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                          className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
                          placeholder="0.001"
                          type="number"
                          step="0.0001"
                        />
                      </div>
                      <div>
                        <Label className="text-purple-200">Currency *</Label>
                        <Select
                          value={newItem.currency}
                          onValueChange={(value) => setNewItem({ ...newItem, currency: value })}
                        >
                          <SelectTrigger className="bg-white/20 border-white/30 text-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ETH">ETH</SelectItem>
                            <SelectItem value="RON">RON</SelectItem>
                            <SelectItem value="USDT">USDT</SelectItem>
                            <SelectItem value="USDC">USDC</SelectItem>
                            <SelectItem value="RONKE">RONKE</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label className="text-purple-200">Supply (optional)</Label>
                      <Input
                        value={newItem.supply}
                        onChange={(e) => setNewItem({ ...newItem, supply: e.target.value })}
                        className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
                        placeholder="Leave empty for unlimited"
                        type="number"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label className="text-purple-200">Image</Label>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setNewItem({ ...newItem, imageFile: e.target.files?.[0] || null })}
                        className="bg-white/20 border-white/30 text-white"
                      />
                    </div>

                    <div>
                      <Label className="text-purple-200">Supported Chains</Label>
                      <div className="flex gap-2 mt-2">
                        <Button
                          type="button"
                          variant={newItem.supportedChains.includes("arbitrum") ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            const chains = newItem.supportedChains.includes("arbitrum")
                              ? newItem.supportedChains.filter((c) => c !== "arbitrum")
                              : [...newItem.supportedChains, "arbitrum"]
                            setNewItem({ ...newItem, supportedChains: chains })
                          }}
                          className="bg-white/10 border-white/30 text-white"
                        >
                          Arbitrum One
                        </Button>
                        <Button
                          type="button"
                          variant={newItem.supportedChains.includes("ronin") ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            const chains = newItem.supportedChains.includes("ronin")
                              ? newItem.supportedChains.filter((c) => c !== "ronin")
                              : [...newItem.supportedChains, "ronin"]
                            setNewItem({ ...newItem, supportedChains: chains })
                          }}
                          className="bg-white/10 border-white/30 text-white"
                        >
                          Ronin
                        </Button>
                      </div>
                    </div>

                    {newItem.supportedChains.includes("arbitrum") && (
                      <div>
                        <Label className="text-purple-200">Arbitrum Contract</Label>
                        <Input
                          value={newItem.arbitrumContract}
                          onChange={(e) => setNewItem({ ...newItem, arbitrumContract: e.target.value })}
                          className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
                          placeholder="0x..."
                        />
                      </div>
                    )}

                    {newItem.supportedChains.includes("ronin") && (
                      <div>
                        <Label className="text-purple-200">Ronin Contract</Label>
                        <Input
                          value={newItem.roninContract}
                          onChange={(e) => setNewItem({ ...newItem, roninContract: e.target.value })}
                          className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
                          placeholder="0x..."
                        />
                      </div>
                    )}
                  </div>
                </div>

                <Separator className="bg-white/20" />

                <Button
                  onClick={handleCreateItem}
                  disabled={creatingItem || uploadingImage}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                  size="lg"
                >
                  {creatingItem ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Creating Item...
                    </div>
                  ) : uploadingImage ? (
                    <div className="flex items-center">
                      <Upload className="w-4 h-4 mr-2" />
                      Uploading Image...
                    </div>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Create Item
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
