"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { WalletConnectButton } from "@/components/wallet/wallet-connect-button"
import { ChainSwitcher } from "@/components/wallet/chain-switcher"
import { useCart } from "@/lib/cart"
import { useWallet } from "@/components/providers/wallet-provider"
import { useAccount } from "wagmi"
import { ArrowLeft, CreditCard, Truck, AlertTriangle } from "lucide-react"
import Link from "next/link"

interface ShippingInfo {
  name: string
  email: string
  address: string
  city: string
  state: string
  country: string
  zipCode: string
}

const COUNTRIES = [
  "United States",
  "Canada",
  "United Kingdom",
  "Germany",
  "France",
  "Japan",
  "Australia",
  "Brazil",
  "Other",
]

const SUPPORTED_CURRENCIES = ["ETH", "USDT", "USDC", "RON", "RONKE"]

export default function CheckoutPage() {
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])

  const router = useRouter()
  const { items, getTotalPrice, clearCart } = useCart()
  const { activeWallet, ronin } = useWallet()
  const { address } = useAccount()
  const [shippingInfo, setShippingInfo] = useState<ShippingInfo>({
    name: "",
    email: "",
    address: "",
    city: "",
    state: "",
    country: "",
    zipCode: "",
  })
  const [selectedCurrency, setSelectedCurrency] = useState("ETH")
  const [processing, setProcessing] = useState(false)
  const [errors, setErrors] = useState<Partial<ShippingInfo>>({})

  const totalPrice = getTotalPrice()
  const isWalletConnected = (activeWallet === "evm" && address) || (activeWallet === "ronin" && ronin.isConnected)

  useEffect(() => {
    if (items.length === 0) {
      router.push("/store?type=merch")
    }
  }, [items.length, router])

  const validateForm = (): boolean => {
    const newErrors: Partial<ShippingInfo> = {}

    if (!shippingInfo.name.trim()) newErrors.name = "Name is required"
    if (!shippingInfo.email.trim()) newErrors.email = "Email is required"
    if (!shippingInfo.address.trim()) newErrors.address = "Address is required"
    if (!shippingInfo.city.trim()) newErrors.city = "City is required"
    if (!shippingInfo.country.trim()) newErrors.country = "Country is required"
    if (!shippingInfo.zipCode.trim()) newErrors.zipCode = "ZIP code is required"

    // Email validation
    if (shippingInfo.email && !/\S+@\S+\.\S+/.test(shippingInfo.email)) {
      newErrors.email = "Invalid email address"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (field: keyof ShippingInfo, value: string) => {
    setShippingInfo((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handlePayment = async () => {
    if (!validateForm()) return
    if (!isWalletConnected) return

    setProcessing(true)

    try {
      // Create order in database
      const orderData = {
        items: items.map((item) => ({
          id: item.id,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
        })),
        shippingInfo,
        totalPrice: totalPrice.toString(),
        currency: selectedCurrency,
        walletAddress: activeWallet === "evm" ? address : ronin.address,
      }

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      })

      const result = await response.json()

      if (result.success) {
        // Simulate crypto payment
        await new Promise((resolve) => setTimeout(resolve, 3000))

        // Update order with payment info
        const paymentData = {
          orderId: result.orderId,
          txHash: "0x" + Math.random().toString(16).substr(2, 64),
          status: "PAID",
        }

        await fetch("/api/orders/payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(paymentData),
        })

        // Clear cart and redirect
        clearCart()
        router.push(`/order-confirmation/${result.orderId}`)
      } else {
        throw new Error(result.error || "Order creation failed")
      }
    } catch (error) {
      console.error("Payment failed:", error)
      alert("Payment failed. Please try again.")
    } finally {
      setProcessing(false)
    }
  }

  if (!mounted) {
    return <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600 flex items-center justify-center">
      <div className="text-white">Loading...</div>
    </div>
  }

  if (items.length === 0) {
    return null // Will redirect via useEffect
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
          {/* Checkout Form */}
          <div className="space-y-6">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Truck className="w-5 h-5" />
                  Shipping Information
                </CardTitle>
                <CardDescription className="text-purple-100">
                  Enter your shipping details for merchandise delivery
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name" className="text-purple-200">
                      Full Name *
                    </Label>
                    <Input
                      id="name"
                      value={shippingInfo.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
                      placeholder="John Doe"
                    />
                    {errors.name && <p className="text-red-400 text-sm mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-purple-200">
                      Email Address *
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={shippingInfo.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
                      placeholder="john@example.com"
                    />
                    {errors.email && <p className="text-red-400 text-sm mt-1">{errors.email}</p>}
                  </div>
                </div>

                <div>
                  <Label htmlFor="address" className="text-purple-200">
                    Street Address *
                  </Label>
                  <Input
                    id="address"
                    value={shippingInfo.address}
                    onChange={(e) => handleInputChange("address", e.target.value)}
                    className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
                    placeholder="123 Main Street"
                  />
                  {errors.address && <p className="text-red-400 text-sm mt-1">{errors.address}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city" className="text-purple-200">
                      City *
                    </Label>
                    <Input
                      id="city"
                      value={shippingInfo.city}
                      onChange={(e) => handleInputChange("city", e.target.value)}
                      className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
                      placeholder="New York"
                    />
                    {errors.city && <p className="text-red-400 text-sm mt-1">{errors.city}</p>}
                  </div>
                  <div>
                    <Label htmlFor="state" className="text-purple-200">
                      State/Province
                    </Label>
                    <Input
                      id="state"
                      value={shippingInfo.state}
                      onChange={(e) => handleInputChange("state", e.target.value)}
                      className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
                      placeholder="NY"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="country" className="text-purple-200">
                      Country *
                    </Label>
                    <Select value={shippingInfo.country} onValueChange={(value) => handleInputChange("country", value)}>
                      <SelectTrigger className="bg-white/20 border-white/30 text-white">
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        {COUNTRIES.map((country) => (
                          <SelectItem key={country} value={country}>
                            {country}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.country && <p className="text-red-400 text-sm mt-1">{errors.country}</p>}
                  </div>
                  <div>
                    <Label htmlFor="zipCode" className="text-purple-200">
                      ZIP/Postal Code *
                    </Label>
                    <Input
                      id="zipCode"
                      value={shippingInfo.zipCode}
                      onChange={(e) => handleInputChange("zipCode", e.target.value)}
                      className="bg-white/20 border-white/30 text-white placeholder:text-gray-300"
                      placeholder="10001"
                    />
                    {errors.zipCode && <p className="text-red-400 text-sm mt-1">{errors.zipCode}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Payment Method
                </CardTitle>
                <CardDescription className="text-purple-100">Choose your preferred cryptocurrency</CardDescription>
              </CardHeader>
              <CardContent>
                <div>
                  <Label className="text-purple-200">Payment Currency</Label>
                  <Select value={selectedCurrency} onValueChange={setSelectedCurrency}>
                    <SelectTrigger className="bg-white/20 border-white/30 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SUPPORTED_CURRENCIES.map((currency) => (
                        <SelectItem key={currency} value={currency}>
                          {currency}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <img
                      src={item.imageUrl || `/placeholder.svg?height=50&width=50&query=${item.title}`}
                      alt={item.title}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h4 className="text-white font-medium">{item.title}</h4>
                      <p className="text-purple-200 text-sm">Qty: {item.quantity}</p>
                    </div>
                    <div className="text-white font-medium">
                      {(Number.parseFloat(item.price) * item.quantity).toFixed(4)} {item.currency}
                    </div>
                  </div>
                ))}

                <Separator className="bg-white/20" />

                <div className="space-y-2">
                  <div className="flex justify-between text-purple-200">
                    <span>Subtotal</span>
                    <span>{totalPrice.toFixed(4)} ETH</span>
                  </div>
                  <div className="flex justify-between text-purple-200">
                    <span>Shipping</span>
                    <span>Free</span>
                  </div>
                  <Separator className="bg-white/20" />
                  <div className="flex justify-between text-white font-bold text-lg">
                    <span>Total</span>
                    <span>
                      {totalPrice.toFixed(4)} {selectedCurrency}
                    </span>
                  </div>
                </div>

                {!isWalletConnected && (
                  <div className="flex items-center gap-2 p-3 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-yellow-400" />
                    <span className="text-yellow-200 text-sm">Connect your wallet to complete the purchase</span>
                  </div>
                )}

                <div className="pt-4">
                  {!isWalletConnected ? (
                    <WalletConnectButton />
                  ) : (
                    <Button
                      onClick={handlePayment}
                      disabled={processing}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                      size="lg"
                    >
                      {processing ? (
                        <div className="flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Processing Payment...
                        </div>
                      ) : (
                        <>
                          <CreditCard className="w-4 h-4 mr-2" />
                          Pay {totalPrice.toFixed(4)} {selectedCurrency}
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
