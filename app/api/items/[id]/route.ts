import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = await createClient()

    const { data: item, error } = await supabase.from("items").select("*").eq("id", params.id).single()

    if (error || !item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 })
    }

    return NextResponse.json({ item })
  } catch (error) {
    console.error("Failed to fetch item:", error)
    return NextResponse.json({ error: "Failed to fetch item" }, { status: 500 })
  }
}
