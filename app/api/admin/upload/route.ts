import { type NextRequest, NextResponse } from "next/server"
import { validateAdminAuth } from "@/lib/admin-auth"

export async function POST(request: NextRequest) {
  if (!validateAdminAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // For demo purposes, we'll return a placeholder URL
    // In production, you would upload to nft.storage or another service
    const imageUrl = `/placeholder.svg?height=400&width=400&query=${encodeURIComponent(file.name)}`

    // Simulate upload delay
    await new Promise((resolve) => setTimeout(resolve, 2000))

    return NextResponse.json({
      success: true,
      imageUrl,
      message: "Image uploaded successfully",
    })
  } catch (error) {
    console.error("Upload failed:", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}
