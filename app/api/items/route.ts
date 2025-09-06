import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const { data: items, error } = await supabase
      .from("items")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false })

    if (error) {
      throw error
    }

    return NextResponse.json({ items })
  } catch (error) {
    console.error("Failed to fetch items:", error)
    return NextResponse.json({ error: "Failed to fetch items" }, { status: 500 })
  }
}
