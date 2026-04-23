import { NextResponse } from "next/server"
import { headers } from "next/headers"

export async function GET() {
  const clientId = process.env.STRAVA_CLIENT_ID
  
  // Get the host from headers for dynamic redirect
  const headersList = await headers()
  const host = headersList.get("host") || "localhost:3000"
  const protocol = host.includes("localhost") ? "http" : "https"
  const redirectUri = `${protocol}://${host}/api/strava/callback`

  if (!clientId) {
    return NextResponse.json(
      { error: "Strava client ID not configured" },
      { status: 500 }
    )
  }

  const scope = "read,activity:read_all"
  const authUrl = `https://www.strava.com/oauth/authorize?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}`

  return NextResponse.redirect(authUrl)
}
