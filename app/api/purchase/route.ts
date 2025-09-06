import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { itemId, walletAddress, quantity, totalPrice, currency, txHash, chain } = await request.json()

    // Validate required fields
    if (!itemId || !walletAddress || !quantity || !totalPrice || !currency || !txHash) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const supabase = await createClient()

    // Get the item
    const { data: item, error: itemError } = await supabase.from("items").select("*").eq("id", itemId).single()

    if (itemError || !item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 })
    }

    if (!item.is_active) {
      return NextResponse.json({ error: "Item is not available for purchase" }, { status: 400 })
    }

    // Check supply for merchandise
    if (item.stock !== null && item.stock < quantity) {
      return NextResponse.json({ error: "Insufficient supply" }, { status: 400 })
    }

    // Create purchase record
    const { data: purchase, error: purchaseError } = await supabase
      .from("purchases")
      .insert({
        item_id: itemId,
        wallet_address: walletAddress,
        transaction_hash: txHash,
        chain: chain || item.chain,
        amount: totalPrice,
        currency,
      })
      .select()
      .single()

    if (purchaseError) {
      throw purchaseError
    }

    // Update item stock for merchandise
    if (item.stock !== null) {
      const { error: updateError } = await supabase
        .from("items")
        .update({ stock: item.stock - quantity })
        .eq("id", itemId)

      if (updateError) {
        console.error("Failed to update stock:", updateError)
      }
    }

    return NextResponse.json({
      success: true,
      purchaseId: purchase.id,
      message: "Purchase recorded successfully",
    })
  } catch (error) {
    console.error("Purchase API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
