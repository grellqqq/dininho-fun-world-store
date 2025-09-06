import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Starting database seed...")

  // Create admin user
  const admin = await prisma.admin.upsert({
    where: { email: "admin@dininhofunworld.com" },
    update: {},
    create: {
      email: "admin@dininhofunworld.com",
      name: "Dininho Admin",
      apiKey: process.env.ADMIN_API_KEY || "dinao12345",
    },
  })
  console.log("✅ Created admin user:", admin.email)

  // Create sample NFT items
  const nftItems = await Promise.all([
    prisma.item.upsert({
      where: { id: "dininho-genesis-nft" },
      update: {},
      create: {
        id: "dininho-genesis-nft",
        title: "Dininho Genesis NFT",
        description: "The original Dininho character NFT with unique traits and abilities in the Fun World ecosystem.",
        price: 0.05,
        currency: "ETH",
        type: "NFT",
        chain: "ARBITRUM",
        imageUrl:
          "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/dininho.jpg-CjKPINUghAXDDl8A66en9zXf3xziXy.jpeg",
        metadata: {
          rarity: "legendary",
          traits: {
            color: "purple",
            expression: "happy",
            background: "cosmic",
          },
          tokenURI: "ipfs://QmYourMetadataHashHere1",
        },
      },
    }),
    prisma.item.upsert({
      where: { id: "dininho-ronin-warrior" },
      update: {},
      create: {
        id: "dininho-ronin-warrior",
        title: "Dininho Ronin Warrior",
        description: "A special blue Dininho NFT exclusive to the Ronin network with warrior attributes.",
        price: 100,
        currency: "RON",
        type: "NFT",
        chain: "RONIN",
        imageUrl:
          "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/dino%20ronin-AZ7SsDQzHuiCWE9VZiJlgS1kAfA5L3.png",
        metadata: {
          rarity: "epic",
          traits: {
            color: "blue",
            class: "warrior",
            weapon: "katana",
          },
          tokenURI: "ipfs://QmYourMetadataHashHere2",
        },
      },
    }),
  ])
  console.log("✅ Created NFT items:", nftItems.length)

  // Create sample merchandise items
  const merchItems = await Promise.all([
    prisma.item.upsert({
      where: { id: "dininho-plushie" },
      update: {},
      create: {
        id: "dininho-plushie",
        title: "Dininho Plushie",
        description: "Official Dininho Fun World plushie toy - soft, cuddly, and perfect for fans!",
        price: 29.99,
        currency: "USDC",
        type: "MERCH",
        chain: "ARBITRUM",
        imageUrl:
          "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/modular_dininho_png-3VStp5gshsdAdBeYg52PbI42pgWS6z.png",
        stock: 100,
        metadata: {
          size: "medium",
          material: "cotton",
          weight: "200g",
        },
      },
    }),
    prisma.item.upsert({
      where: { id: "dininho-tshirt" },
      update: {},
      create: {
        id: "dininho-tshirt",
        title: "Dininho T-Shirt",
        description: "Premium quality t-shirt featuring the iconic Dininho Fun World logo.",
        price: 24.99,
        currency: "USDC",
        type: "MERCH",
        chain: "ARBITRUM",
        imageUrl:
          "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/new_logo-export-Mm2KcB0X2AWzUlS51fTWm5N23Zyy8Z.png",
        stock: 50,
        metadata: {
          sizes: ["S", "M", "L", "XL"],
          material: "100% cotton",
          color: "purple",
        },
      },
    }),
    prisma.item.upsert({
      where: { id: "dininho-sticker-pack" },
      update: {},
      create: {
        id: "dininho-sticker-pack",
        title: "Dininho Sticker Pack",
        description: "Collection of 10 premium vinyl stickers featuring different Dininho expressions.",
        price: 9.99,
        currency: "USDC",
        type: "MERCH",
        chain: "ARBITRUM",
        imageUrl:
          "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image%20%281%29-EXmEpVijk0VuaKLajGnAlqAomSUIxL.png",
        stock: 200,
        metadata: {
          quantity: 10,
          material: "vinyl",
          waterproof: true,
        },
      },
    }),
  ])
  console.log("✅ Created merchandise items:", merchItems.length)

  // Create sample purchase record
  const samplePurchase = await prisma.purchase.create({
    data: {
      itemId: "dininho-genesis-nft",
      walletAddress: "0x1234567890123456789012345678901234567890",
      transactionHash: "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
      chain: "ARBITRUM",
      amount: 0.05,
      currency: "ETH",
    },
  })
  console.log("✅ Created sample purchase:", samplePurchase.id)

  console.log("🎉 Database seed completed successfully!")
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error("❌ Seed failed:", e)
    await prisma.$disconnect()
    process.exit(1)
  })
