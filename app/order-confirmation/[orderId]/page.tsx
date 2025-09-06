"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Package, Truck, Mail } from "lucide-react"
import Link from "next/link"

interface Order {
  id: string
  items: Array<{
    title: string
    quantity: number
    price: string
  }>
  totalPrice: string
  currency: string
  status: string
  txHash?: string
  customerName: string
  customerEmail: string
  shippingAddress: string
  createdAt: string
}

export default function OrderConfirmationPage() {
  const params = useParams()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params?.orderId) {
      fetchOrder(params.orderId as string)
    }
  }, [params?.orderId])

  const fetchOrder = async (orderId: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`)
      const data = await response.json()
      setOrder(data.order)
    } catch (error) {
      console.error("Failed to fetch order:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600">
        <div className="container mx-auto px-4 py-20">
          <div className="text-center text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
            <p>Loading order details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600">
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Order Not Found</h1>
          <p className="text-purple-100 mb-8">The order you're looking for doesn't exist.</p>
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
          <Link href="/" className="flex items-center gap-3">
            <img
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/new_logo-export-Mm2KcB0X2AWzUlS51fTWm5N23Zyy8Z.png"
              alt="Dininho Fun World"
              className="h-12 pixel-perfect"
            />
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Success Header */}
          <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-center">
            <CardContent className="p-8">
              <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-white mb-2">Order Confirmed!</h1>
              <p className="text-purple-100 mb-4">
                Thank you for your purchase. Your order has been successfully placed and payment confirmed.
              </p>
              <Badge variant="secondary" className="bg-green-600 text-white">
                Order #{order.id.slice(-8).toUpperCase()}
              </Badge>
            </CardContent>
          </Card>

          {/* Order Details */}
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Package className="w-5 h-5" />
                Order Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.items.map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <div>
                    <span className="text-white font-medium">{item.title}</span>
                    <span className="text-purple-200 ml-2">x{item.quantity}</span>
                  </div>
                  <span className="text-white">
                    {(Number.parseFloat(item.price) * item.quantity).toFixed(4)} {order.currency}
                  </span>
                </div>
              ))}
              <div className="border-t border-white/20 pt-4">
                <div className="flex justify-between items-center font-bold text-lg">
                  <span className="text-white">Total</span>
                  <span className="text-white">
                    {order.totalPrice} {order.currency}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Info */}
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Truck className="w-5 h-5" />
                Shipping Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-white">
                <p className="font-medium">{order.customerName}</p>
                <p className="text-purple-200 whitespace-pre-line">{order.shippingAddress}</p>
              </div>
            </CardContent>
          </Card>

          {/* Next Steps */}
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Mail className="w-5 h-5" />
                What's Next?
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-purple-600 text-white text-sm flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <p className="text-white font-medium">Confirmation Email</p>
                  <p className="text-purple-200 text-sm">
                    We've sent a confirmation email to {order.customerEmail} with your order details.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-purple-600 text-white text-sm flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <p className="text-white font-medium">Processing</p>
                  <p className="text-purple-200 text-sm">
                    Your order is being processed and will be shipped within 3-5 business days.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-purple-600 text-white text-sm flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <p className="text-white font-medium">Tracking</p>
                  <p className="text-purple-200 text-sm">You'll receive tracking information once your order ships.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Transaction Info */}
          {order.txHash && (
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-purple-200 text-sm mb-2">Transaction Hash</p>
                  <p className="text-white font-mono text-sm break-all">{order.txHash}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button asChild className="flex-1 bg-purple-600 hover:bg-purple-700">
              <Link href="/store">Continue Shopping</Link>
            </Button>
            <Button asChild variant="outline" className="flex-1 bg-white/10 border-white/30 text-white">
              <Link href="/my-items">View My Items</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
