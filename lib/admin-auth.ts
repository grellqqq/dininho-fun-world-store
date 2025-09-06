import type { NextRequest } from "next/server"

export function validateAdminAuth(request: NextRequest): boolean {
  const apiKey = request.headers.get("x-api-key") || request.nextUrl.searchParams.get("apiKey")
  const adminApiKey = process.env.ADMIN_API_KEY

  if (!adminApiKey) {
    console.warn("ADMIN_API_KEY not configured")
    return false
  }

  return apiKey === adminApiKey
}

export function getAdminAuthError() {
  return new Response(JSON.stringify({ error: "Unauthorized. Valid API key required." }), {
    status: 401,
    headers: { "Content-Type": "application/json" },
  })
}
