import { type NextRequest, NextResponse } from "next/server"
import { validateAdminAuth } from "@/lib/admin-auth"

export async function GET(request: NextRequest) {
  if (!validateAdminAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  return NextResponse.json({ success: true, message: "Authenticated" })
}
