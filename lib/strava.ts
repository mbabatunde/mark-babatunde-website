import { createClient } from "@/lib/supabase/server"

const STRAVA_API_URL = "https://www.strava.com/api/v3"
const STRAVA_TOKEN_URL = "https://www.strava.com/oauth/token"

export interface StravaActivity {
  id: number
  name: string
  type: string
  sport_type: string
  distance: number
  moving_time: number
  elapsed_time: number
  total_elevation_gain: number
  start_date: string
  start_date_local: string
  average_speed: number
  max_speed: number
  average_heartrate?: number
  max_heartrate?: number
  kudos_count: number
  suffer_score?: number
}

export interface StravaTokens {
  access_token: string
  refresh_token: string
  expires_at: number
  athlete_id?: number
}

async function getStoredTokens(): Promise<StravaTokens | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("strava_tokens")
    .select("*")
    .eq("user_id", "admin")
    .maybeSingle()

  if (error || !data) return null

  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: data.expires_at,
    athlete_id: data.athlete_id,
  }
}

async function saveTokens(tokens: StravaTokens): Promise<void> {
  const supabase = await createClient()
  
  const { data: existing } = await supabase
    .from("strava_tokens")
    .select("id")
    .eq("user_id", "admin")
    .maybeSingle()

  if (existing) {
    await supabase
      .from("strava_tokens")
      .update({
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: tokens.expires_at,
        athlete_id: tokens.athlete_id,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", "admin")
  } else {
    await supabase.from("strava_tokens").insert({
      user_id: "admin",
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_at: tokens.expires_at,
      athlete_id: tokens.athlete_id,
    })
  }
}

async function refreshAccessToken(refreshToken: string): Promise<StravaTokens | null> {
  const clientId = process.env.STRAVA_CLIENT_ID
  const clientSecret = process.env.STRAVA_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    console.error("Strava credentials not configured")
    return null
  }

  try {
    const response = await fetch(STRAVA_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    })

    if (!response.ok) {
      console.error("Failed to refresh Strava token:", await response.text())
      return null
    }

    const data = await response.json()
    const tokens: StravaTokens = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: data.expires_at,
      athlete_id: data.athlete?.id,
    }

    await saveTokens(tokens)
    return tokens
  } catch (error) {
    console.error("Error refreshing Strava token:", error)
    return null
  }
}

export async function getValidAccessToken(): Promise<string | null> {
  const tokens = await getStoredTokens()
  
  if (!tokens) {
    return null
  }

  const now = Math.floor(Date.now() / 1000)
  
  if (tokens.expires_at > now + 60) {
    return tokens.access_token
  }

  const refreshed = await refreshAccessToken(tokens.refresh_token)
  return refreshed?.access_token || null
}

export async function getActivities(limit = 30): Promise<StravaActivity[]> {
  const accessToken = await getValidAccessToken()
  
  if (!accessToken) {
    return []
  }

  try {
    const response = await fetch(
      `${STRAVA_API_URL}/athlete/activities?per_page=${limit}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        next: { revalidate: 3600 },
      }
    )

    if (!response.ok) {
      console.error("Failed to fetch Strava activities:", await response.text())
      return []
    }

    return response.json()
  } catch (error) {
    console.error("Error fetching Strava activities:", error)
    return []
  }
}

export async function getAthleteStats() {
  const tokens = await getStoredTokens()
  const accessToken = await getValidAccessToken()

  if (!accessToken || !tokens?.athlete_id) {
    return null
  }

  try {
    const response = await fetch(
      `${STRAVA_API_URL}/athletes/${tokens.athlete_id}/stats`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        next: { revalidate: 3600 },
      }
    )

    if (!response.ok) {
      console.error("Failed to fetch Strava stats:", await response.text())
      return null
    }

    return response.json()
  } catch (error) {
    console.error("Error fetching Strava stats:", error)
    return null
  }
}

export function formatDistance(meters: number): string {
  const km = meters / 1000
  return km >= 1 ? `${km.toFixed(2)} km` : `${meters.toFixed(0)} m`
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m ${secs}s`
}

export function formatPace(metersPerSecond: number): string {
  if (metersPerSecond === 0) return "-"
  const minutesPerKm = 1000 / metersPerSecond / 60
  const mins = Math.floor(minutesPerKm)
  const secs = Math.round((minutesPerKm - mins) * 60)
  return `${mins}:${secs.toString().padStart(2, "0")} /km`
}

export function getActivityIcon(type: string): string {
  const icons: Record<string, string> = {
    Run: "🏃",
    Ride: "🚴",
    Swim: "🏊",
    Walk: "🚶",
    Hike: "🥾",
    WeightTraining: "🏋️",
    Workout: "💪",
    Yoga: "🧘",
    default: "🏃",
  }
  return icons[type] || icons.default
}
