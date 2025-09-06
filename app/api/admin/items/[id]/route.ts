import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { validateAdminAuth } from "@/lib/admin-auth"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  if (!validateAdminAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const data = await request.json()
    const supabase = await createClient()

    const { data: item, error } = await supabase
      .from("items")
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", params.id)
      .select()
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json({ success: true, item })
  } catch (error) {
    console.error("Failed to update item:", error)
    return NextResponse.json({ error: "Failed to update item" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  if (!validateAdminAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const supabase = await createClient()

    const { error } = await supabase.from("items").delete().eq("id", params.id)

    if (error) {
      throw error
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Failed to delete item:", error)
    return NextResponse.json({ error: "Failed to delete item" }, { status: 500 })
  }
}
