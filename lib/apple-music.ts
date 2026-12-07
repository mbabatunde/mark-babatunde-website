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
  durationMs: number | null
  genres: string[]
}

// An album, playlist, or station from listening history.
export interface MusicCollection {
  id: string
  kind: "album" | "playlist" | "station"
  name: string
  subtitle: string | null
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

export const APPLE_MUSIC_PROFILE_URL = "https://music.apple.com/profile/realbabs"

interface AppleMusicResource {
  id: string
  type: string
  attributes?: {
    name?: string
    artistName?: string
    curatorName?: string
    albumName?: string
    url?: string
    durationInMillis?: number
    genreNames?: string[]
    artwork?: { url?: string }
  }
}

function artwork(resource: AppleMusicResource, size: number) {
  const url = resource.attributes?.artwork?.url
  return url ? url.replace("{w}", String(size)).replace("{h}", String(size)) : null
}

// GETs a personal endpoint (one that needs the listener's user token).
// Returns null when Apple Music isn't connected or the request fails, so
// every caller can fall back without throwing.
async function getPersonal(path: string): Promise<AppleMusicResource[] | null> {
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
    const response = await fetch(`${APPLE_MUSIC_API_URL}${path}`, {
      headers: {
        Authorization: `Bearer ${developerToken}`,
        "Music-User-Token": userToken,
      },
      next: { revalidate: 300 },
    })
    if (!response.ok) {
      console.error(`Apple Music ${path}: ${response.status} ${response.statusText}`)
      return null
    }
    const { data } = await response.json()
    return Array.isArray(data) ? data : null
  } catch (error) {
    console.error(`Apple Music ${path}:`, error)
    return null
  }
}

// Most recent first. Apple serves these ten at a time, so longer lists are
// fetched as parallel pages.
export async function getRecentlyPlayedSongs(limit = 10): Promise<RecentSong[]> {
  const pages = await Promise.all(
    Array.from({ length: Math.ceil(Math.min(limit, 50) / 10) }, (_, page) =>
      getPersonal(`/me/recent/played/tracks?types=songs&limit=10&offset=${page * 10}`)
    )
  )
  return pages
    .flatMap((page) => page ?? [])
    .slice(0, limit)
    .filter((item) => item.attributes?.name)
    .map((item) => ({
      name: item.attributes!.name!,
      artistName: item.attributes!.artistName ?? "",
      albumName: item.attributes!.albumName ?? null,
      url: item.attributes!.url ?? null,
      artworkUrl: artwork(item, 160),
      durationMs: item.attributes!.durationInMillis ?? null,
      genres: (item.attributes!.genreNames ?? []).filter((genre) => genre !== "Music"),
    }))
}

export async function getLastPlayedSong(): Promise<RecentSong | null> {
  const [song] = await getRecentlyPlayedSongs(1)
  return song ?? null
}

function toCollection(item: AppleMusicResource): MusicCollection | null {
  const attributes = item.attributes
  if (!attributes?.name) return null
  const kind = item.type.includes("playlist")
    ? "playlist"
    : item.type.includes("station")
      ? "station"
      : "album"
  return {
    id: item.id,
    kind,
    name: attributes.name,
    subtitle: attributes.artistName ?? attributes.curatorName ?? null,
    url: attributes.url ?? null,
    artworkUrl: artwork(item, 400),
  }
}

// What Apple Music counts as on repeat: the albums and playlists played most
// over the past few weeks.
export async function getHeavyRotation(limit = 10): Promise<MusicCollection[]> {
  const data = await getPersonal(`/me/history/heavy-rotation?limit=${Math.min(limit, 10)}`)
  return (data ?? []).map(toCollection).filter((item): item is MusicCollection => item !== null)
}

// Albums, playlists, and stations started recently, most recent first.
export async function getRecentlyPlayedCollections(limit = 10): Promise<MusicCollection[]> {
  const data = await getPersonal(`/me/recent/played?limit=${Math.min(limit, 10)}`)
  return (data ?? []).map(toCollection).filter((item): item is MusicCollection => item !== null)
}
