/**
 * RateYourMusic Data Utility
 * 
 * RateYourMusic does not have a public API.
 * Album data must be entered manually or scraped (against ToS).
 * 
 * For adding albums, you can:
 * 1. Manually enter album info using the createAlbumEntry helper
 * 2. Use the RYM website to look up:
 *    - Album name
 *    - Artist name
 *    - Album cover (right-click > copy image address)
 * 
 * RYM Album Cover URLs typically follow this pattern:
 * https://e.snmc.io/i/[size]/[hash]/[id].jpg
 * 
 * Alternatively, use other sources for album art:
 * - MusicBrainz/Cover Art Archive (has API)
 * - Last.fm (has API)
 * - iTunes/Apple Music (has API)
 * - Discogs (has API)
 */

export interface RYMAlbum {
  title: string
  artist: string
  coverUrl: string | null
  year?: number
  genres?: string[]
}

/**
 * Manual album entry helper
 * Use this to create album entries with RYM data
 */
export function createAlbumEntry(
  title: string,
  artist: string,
  coverUrl: string,
  year?: number
): RYMAlbum {
  return { title, artist, coverUrl, year }
}

/**
 * Alternative: Fetch album art from MusicBrainz Cover Art Archive
 * This is a free, legal API for album covers
 */
export async function fetchAlbumCover(
  artist: string,
  album: string
): Promise<string | null> {
  try {
    // Search MusicBrainz for the release
    const searchUrl = `https://musicbrainz.org/ws/2/release/?query=artist:${encodeURIComponent(artist)}+release:${encodeURIComponent(album)}&fmt=json&limit=1`
    
    const response = await fetch(searchUrl, {
      headers: {
        "User-Agent": "MarkBabatundeWebsite/1.0 (contact@markbabatunde.com)",
      },
    })
    
    const data = await response.json()
    const mbid = data.releases?.[0]?.id
    
    if (!mbid) return null
    
    // Get cover art from Cover Art Archive
    const coverUrl = `https://coverartarchive.org/release/${mbid}/front-500`
    
    // Check if cover exists
    const coverCheck = await fetch(coverUrl, { method: "HEAD" })
    if (coverCheck.ok) {
      return coverUrl
    }
    
    return null
  } catch (error) {
    console.error("Failed to fetch album cover:", error)
    return null
  }
}
