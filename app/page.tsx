import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShoppingBag, Gamepad2, Users, Trophy } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-700 to-blue-600">
      {/* Header */}
      <header className="border-b border-white/20 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/new_logo-export-Mm2KcB0X2AWzUlS51fTWm5N23Zyy8Z.png"
                alt="Dininho Fun World"
                className="h-12 pixel-perfect"
              />
            </div>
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
              <Button
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-purple-600 bg-transparent"
              >
                Connect Wallet (Coming Soon)
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <div className="flex justify-center mb-8">
            <img
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/modular_dininho_png-3VStp5gshsdAdBeYg52PbI42pgWS6z.png"
              alt="Dininho Character"
              className="h-32 pixel-perfect"
            />
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            Welcome to the
            <span className="block bg-gradient-to-r from-purple-300 to-blue-300 bg-clip-text text-transparent">
              Dininho Fun World Store!
            </span>
          </h1>
          <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">
            Discover exclusive Collectibles and Merch from our beloved Dininho Fun World!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="bg-purple-500 hover:bg-purple-600 text-white font-bold">
              <Link href="/store">Browse NFTs</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white text-white hover:bg-white hover:text-purple-600 bg-transparent"
            >
              <Link href="/store?type=merch">Shop Merch</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <CardHeader>
                <ShoppingBag className="h-8 w-8 text-purple-300 mb-2" />
                <CardTitle>Exclusive NFTs</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-purple-100">
                  Collect unique digital assets from the Dininho universe on Arbitrum and Ronin networks.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <CardHeader>
                <Gamepad2 className="h-8 w-8 text-blue-300 mb-2" />
                <CardTitle>Game Integration</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-purple-100">
                  Use your NFTs directly in Dininho Adventures for special abilities and customization.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <CardHeader>
                <Users className="h-8 w-8 text-green-300 mb-2" />
                <CardTitle>Community Rewards</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-purple-100">
                  Earn exclusive items through community events and special achievements.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white">
              <CardHeader>
                <Trophy className="h-8 w-8 text-yellow-300 mb-2" />
                <CardTitle>Limited Editions</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-purple-100">
                  Get your hands on rare, limited-edition collectibles and merchandise.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/20 bg-black/20 backdrop-blur-sm py-8 px-4">
        <div className="container mx-auto text-center text-purple-100">
          <p>&copy; 2024 Dininho Fun World. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
