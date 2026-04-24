const DISCOGS_API_BASE = "https://api.discogs.com"

interface DiscogsArtist {
  name: string
  id: number
}

interface DiscogsRelease {
  id: number
  title: string
  year: number
  thumb: string
  cover_image: string
  artist: string
  master_id?: number
}

interface DiscogsSearchResult {
  id: number
  title: string
  year?: string
  thumb: string
  cover_image: string
  type: string
  master_id?: number
}

interface DiscogsSearchResponse {
  results: DiscogsSearchResult[]
  pagination: {
    pages: number
    items: number
  }
}

interface DiscogsMasterRelease {
  id: number
  title: string
  artists: DiscogsArtist[]
  year: number
  images?: Array<{
    type: string
    uri: string
    uri150: string
  }>
}

function getAuthHeader(): string {
  const consumerKey = process.env.DISCOGS_CONSUMER_KEY
  const consumerSecret = process.env.DISCOGS_CONSUMER_SECRET
  
  if (!consumerKey || !consumerSecret) {
    throw new Error("Discogs API credentials not configured")
  }
  
  return `Discogs key=${consumerKey}, secret=${consumerSecret}`
}

function getUserAgent(): string {
  return "MarkBabatundeWebsite/1.0 +https://markbabatunde.com"
}

export async function searchAlbum(query: string, artist?: string): Promise<DiscogsSearchResult[]> {
  const params = new URLSearchParams({
    q: artist ? `${artist} ${query}` : query,
    type: "release",
    per_page: "10",
  })
  
  const response = await fetch(`${DISCOGS_API_BASE}/database/search?${params}`, {
    headers: {
      Authorization: getAuthHeader(),
      "User-Agent": getUserAgent(),
    },
  })
  
  if (!response.ok) {
    console.error("Discogs search error:", response.status, await response.text())
    return []
  }
  
  const data: DiscogsSearchResponse = await response.json()
  return data.results
}

export async function getMasterRelease(masterId: number): Promise<DiscogsMasterRelease | null> {
  const response = await fetch(`${DISCOGS_API_BASE}/masters/${masterId}`, {
    headers: {
      Authorization: getAuthHeader(),
      "User-Agent": getUserAgent(),
    },
  })
  
  if (!response.ok) {
    console.error("Discogs master release error:", response.status)
    return null
  }
  
  return response.json()
}

export async function getRelease(releaseId: number): Promise<DiscogsRelease | null> {
  const response = await fetch(`${DISCOGS_API_BASE}/releases/${releaseId}`, {
    headers: {
      Authorization: getAuthHeader(),
      "User-Agent": getUserAgent(),
    },
  })
  
  if (!response.ok) {
    console.error("Discogs release error:", response.status)
    return null
  }
  
  const data = await response.json()
  return {
    id: data.id,
    title: data.title,
    year: data.year,
    thumb: data.thumb || "",
    cover_image: data.images?.[0]?.uri || data.thumb || "",
    artist: data.artists?.map((a: DiscogsArtist) => a.name).join(", ") || "",
    master_id: data.master_id,
  }
}

export interface AlbumInfo {
  title: string
  artist: string
  coverUrl: string
  year?: number
  discogsId?: number
}

export async function getAlbumInfo(albumTitle: string, artistName?: string): Promise<AlbumInfo | null> {
  const results = await searchAlbum(albumTitle, artistName)
  
  if (results.length === 0) {
    return null
  }
  
  // Find best match - prefer master releases
  const bestMatch = results.find(r => r.master_id) || results[0]
  
  // Extract artist from title (format is usually "Artist - Title")
  const titleParts = bestMatch.title.split(" - ")
  const artist = titleParts.length > 1 ? titleParts[0] : artistName || "Unknown Artist"
  const title = titleParts.length > 1 ? titleParts.slice(1).join(" - ") : bestMatch.title
  
  return {
    title,
    artist,
    coverUrl: bestMatch.cover_image || bestMatch.thumb,
    year: bestMatch.year ? parseInt(bestMatch.year) : undefined,
    discogsId: bestMatch.id,
  }
}

export async function fetchAndUpdateAlbumFromDiscogs(
  albumTitle: string,
  artistName?: string
): Promise<AlbumInfo | null> {
  try {
    const albumInfo = await getAlbumInfo(albumTitle, artistName)
    return albumInfo
  } catch (error) {
    console.error("Error fetching album from Discogs:", error)
    return null
  }
}
