import { createPrivateKey, sign } from "node:crypto"

const APPLE_MUSIC_API_URL = "https://api.music.apple.com/v1"
// Apple allows up to ~6 months; a short lifetime limits damage if one leaks.
const TOKEN_LIFETIME_SECONDS = 60 * 60 * 12

export interface RecentSong {
  name: string
  artistName: string
  albumName: string | null
  url: string | null
  artworkUrl: string | null
}

let cachedToken: { value: string; expiresAt: number } | null = null

function base64url(input: string | Buffer) {
  return Buffer.from(input).toString("base64url")
}

function getConfig() {
  const teamId = process.env.APPLE_MUSIC_TEAM_ID
  const keyId = process.env.APPLE_MUSIC_KEY_ID
  // Env files often store the .p8 contents on one line with literal "\n".
  const privateKey = process.env.APPLE_MUSIC_PRIVATE_KEY?.replace(/\\n/g, "\n")

  if (!teamId || !keyId || !privateKey) return null
  return { teamId, keyId, privateKey }
}

export function isAppleMusicConfigured() {
  return getConfig() !== null
}

// Signs an ES256 developer token as described in
// https://developer.apple.com/documentation/applemusicapi/generating-developer-tokens
export function createDeveloperToken(): string | null {
  const config = getConfig()
  if (!config) return null

  const now = Math.floor(Date.now() / 1000)
  if (cachedToken && cachedToken.expiresAt - 60 > now) return cachedToken.value

  const header = base64url(JSON.stringify({ alg: "ES256", kid: config.keyId }))
  const payload = base64url(
    JSON.stringify({
      iss: config.teamId,
      iat: now,
      exp: now + TOKEN_LIFETIME_SECONDS,
    })
  )
  const signature = sign("sha256", Buffer.from(`${header}.${payload}`), {
    key: createPrivateKey(config.privateKey),
    dsaEncoding: "ieee-p1363",
  })

  const value = `${header}.${payload}.${base64url(signature)}`
  cachedToken = { value, expiresAt: now + TOKEN_LIFETIME_SECONDS }
  return value
}

export async function getLastPlayedSong(): Promise<RecentSong | null> {
  const userToken = process.env.APPLE_MUSIC_USER_TOKEN
  if (!userToken) return null

  let developerToken: string | null
  try {
    developerToken = createDeveloperToken()
  } catch (error) {
    console.error("Could not sign Apple Music developer token:", error)
    return null
  }
  if (!developerToken) return null

  try {
    const response = await fetch(
      `${APPLE_MUSIC_API_URL}/me/recent/played/tracks?limit=1&types=songs`,
      {
        headers: {
          Authorization: `Bearer ${developerToken}`,
          "Music-User-Token": userToken,
        },
        next: { revalidate: 300 },
      }
    )

    if (!response.ok) {
      console.error(
        `Could not load Apple Music recently played: ${response.status} ${response.statusText}`
      )
      return null
    }

    const { data } = await response.json()
    const attributes = data?.[0]?.attributes
    if (!attributes) return null

    return {
      name: attributes.name,
      artistName: attributes.artistName,
      albumName: attributes.albumName ?? null,
      url: attributes.url ?? null,
      artworkUrl: attributes.artwork?.url
        ? attributes.artwork.url.replace("{w}", "96").replace("{h}", "96")
        : null,
    }
  } catch (error) {
    console.error("Could not load Apple Music recently played:", error)
    return null
  }
}
