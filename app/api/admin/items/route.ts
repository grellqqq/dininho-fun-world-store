import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { validateAdminAuth } from "@/lib/admin-auth"

export async function GET(request: NextRequest) {
  if (!validateAdminAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const supabase = await createClient()

    const { data: items, error } = await supabase.from("items").select("*").order("created_at", { ascending: false })

    if (error) {
      throw error
    }

    return NextResponse.json({ items })
  } catch (error) {
    console.error("Failed to fetch items:", error)
    return NextResponse.json({ error: "Failed to fetch items" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  if (!validateAdminAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const data = await request.json()
    const supabase = await createClient()

    const { data: item, error } = await supabase
      .from("items")
      .insert({
        title: data.title,
        description: data.description,
        type: data.type,
        price: data.price,
        currency: data.currency,
        stock: data.stock,
        image_url: data.imageUrl,
        chain: data.chain,
        metadata: data.metadata || {},
        is_active: data.isActive || false,
      })
      .select()
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json({ success: true, item })
  } catch (error) {
    console.error("Failed to create item:", error)
    return NextResponse.json({ error: "Failed to create item" }, { status: 500 })
  }
}
