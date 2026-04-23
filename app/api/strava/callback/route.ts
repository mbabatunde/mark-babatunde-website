import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const error = searchParams.get("error")

  if (error) {
    return NextResponse.redirect(`${origin}/activity?error=${error}`)
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/activity?error=no_code`)
  }

  const clientId = process.env.STRAVA_CLIENT_ID
  const clientSecret = process.env.STRAVA_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${origin}/activity?error=config_error`)
  }

  try {
    const tokenResponse = await fetch("https://www.strava.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        grant_type: "authorization_code",
      }),
    })

    if (!tokenResponse.ok) {
      console.error("Token exchange failed:", await tokenResponse.text())
      return NextResponse.redirect(`${origin}/activity?error=token_error`)
    }

    const data = await tokenResponse.json()
    
    const supabase = await createClient()
    
    // Check if tokens already exist
    const { data: existing } = await supabase
      .from("strava_tokens")
      .select("id")
      .eq("user_id", "admin")
      .maybeSingle()

    if (existing) {
      const { error: updateError } = await supabase
        .from("strava_tokens")
        .update({
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          expires_at: data.expires_at,
          athlete_id: data.athlete?.id,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", "admin")
      
      if (updateError) {
        console.error("Strava token update error:", updateError)
        return NextResponse.redirect(`${origin}/activity?error=db_update_error`)
      }
    } else {
      const { error: insertError } = await supabase.from("strava_tokens").insert({
        user_id: "admin",
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: data.expires_at,
        athlete_id: data.athlete?.id,
      })
      
      if (insertError) {
        console.error("Strava token insert error:", insertError)
        return NextResponse.redirect(`${origin}/activity?error=db_insert_error`)
      }
    }

    return NextResponse.redirect(`${origin}/activity?success=true`)
  } catch (error) {
    console.error("Strava OAuth error:", error)
    return NextResponse.redirect(`${origin}/activity?error=unknown`)
  }
}
