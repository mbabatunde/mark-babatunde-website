import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { STRAVA_STATE_COOKIE } from "@/lib/strava-oauth"


export async function GET(request: NextRequest) {
  const { origin } = request.nextUrl

  // Only the signed-in admin can connect (or replace) the site's Strava account.
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.redirect(`${origin}/admin/login`)
  }

  const clientId = process.env.STRAVA_CLIENT_ID
  if (!clientId) {
    return NextResponse.json({ error: "Strava client ID not configured" }, { status: 500 })
  }

  // A one-time value Strava hands back, so the callback only accepts a
  // sign-in this browser started.
  const state = crypto.randomUUID()
  const authUrl = new URL("https://www.strava.com/oauth/authorize")
  authUrl.search = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: `${origin}/api/strava/callback`,
    scope: "read,activity:read_all",
    state,
  }).toString()

  const response = NextResponse.redirect(authUrl)
  response.cookies.set(STRAVA_STATE_COOKIE, state, {
    httpOnly: true,
    secure: origin.startsWith("https:"),
    sameSite: "lax",
    path: "/api/strava/callback",
    maxAge: 600,
  })
  return response
}
