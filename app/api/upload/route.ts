import { type NextRequest, NextResponse } from "next/server"
import { NFTStorage, File } from "nft.storage"

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"]

export async function POST(request: NextRequest) {
  try {
    const apiKey = request.headers.get("x-admin-api-key")
    if (!apiKey || apiKey !== process.env.ADMIN_API_KEY) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const nftStorageKey = process.env.NFT_STORAGE_KEY
    if (!nftStorageKey) {
      return NextResponse.json({ error: "NFT Storage not configured" }, { status: 500 })
    }

    const client = new NFTStorage({ token: nftStorageKey })

    const formData = await request.formData()
    const file = formData.get("image") as File
    const name = formData.get("name") as string
    const description = formData.get("description") as string
    const attributes = formData.get("attributes") as string

    if (!file) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 })
    }

    if (!name || !description) {
      return NextResponse.json({ error: "Name and description are required" }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File too large. Maximum size is 10MB" }, { status: 400 })
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          error: "Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed",
        },
        { status: 400 },
      )
    }

    const buffer = await file.arrayBuffer()
    const imageFile = new File([buffer], file.name, { type: file.type })

    const imageCid = await client.storeBlob(imageFile)
    console.log("[v0] Image uploaded to IPFS:", imageCid)

    let parsedAttributes = []
    if (attributes) {
      try {
        parsedAttributes = JSON.parse(attributes)
      } catch (error) {
        return NextResponse.json({ error: "Invalid attributes JSON" }, { status: 400 })
      }
    }

    const metadata = {
      name,
      description,
      image: `ipfs://${imageCid}`,
      attributes: parsedAttributes,
      external_url: "https://dininhofunworld.com",
      background_color: "8B5CF6",
    }

    const metadataFile = new File([JSON.stringify(metadata)], "metadata.json", {
      type: "application/json",
    })
    const metadataCid = await client.storeBlob(metadataFile)

    console.log("[v0] Metadata uploaded to IPFS:", metadataCid)

    return NextResponse.json({
      success: true,
      imageCid,
      metadataCid,
      metadataUri: `ipfs://${metadataCid}`,
      imageUri: `ipfs://${imageCid}`,
      metadata,
    })
  } catch (error) {
    console.error("[v0] Upload error:", error)
    return NextResponse.json(
      {
        error: "Upload failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
