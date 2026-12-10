import { NextRequest, NextResponse } from "next/server"
import { searchAlbum, getAlbumInfo } from "@/lib/discogs"
import { requireUser } from "@/lib/supabase/require-user"

export async function GET(request: NextRequest) {
  // Admin only: it spends the site's Discogs rate limit.
  const { denied } = await requireUser()
  if (denied) return denied

  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get("q")
  const artist = searchParams.get("artist")
  const detailed = searchParams.get("detailed") === "true"

  if (!query) {
    return NextResponse.json({ error: "Query parameter 'q' is required" }, { status: 400 })
  }

  try {
    if (detailed) {
      // Get detailed album info with best match
      const albumInfo = await getAlbumInfo(query, artist || undefined)
      if (!albumInfo) {
        return NextResponse.json({ error: "Album not found" }, { status: 404 })
      }
      return NextResponse.json(albumInfo)
    } else {
      // Return search results
      const results = await searchAlbum(query, artist || undefined)
      return NextResponse.json({ results })
    }
  } catch (error) {
    console.error("Discogs API error:", error)
    return NextResponse.json(
      { error: "Failed to search Discogs" },
      { status: 500 }
    )
  }
}
