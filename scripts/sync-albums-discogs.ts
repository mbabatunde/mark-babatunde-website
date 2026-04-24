/**
 * Script to sync album data from Discogs API
 * 
 * Run with: npx tsx scripts/sync-albums-discogs.ts
 * 
 * This script will:
 * 1. Fetch all albums from the database
 * 2. Search Discogs for each album
 * 3. Update the album with cover art, corrected title, and artist
 */

import { createClient } from "@supabase/supabase-js"

const DISCOGS_API_BASE = "https://api.discogs.com"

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
}

async function searchDiscogs(query: string, artist?: string): Promise<DiscogsSearchResult[]> {
  const consumerKey = process.env.DISCOGS_CONSUMER_KEY
  const consumerSecret = process.env.DISCOGS_CONSUMER_SECRET
  
  if (!consumerKey || !consumerSecret) {
    throw new Error("Discogs API credentials not configured")
  }
  
  const params = new URLSearchParams({
    q: artist ? `${artist} ${query}` : query,
    type: "release",
    per_page: "5",
  })
  
  const response = await fetch(`${DISCOGS_API_BASE}/database/search?${params}`, {
    headers: {
      Authorization: `Discogs key=${consumerKey}, secret=${consumerSecret}`,
      "User-Agent": "MarkBabatundeWebsite/1.0 +https://markbabatunde.com",
    },
  })
  
  if (!response.ok) {
    console.error("Discogs search error:", response.status, await response.text())
    return []
  }
  
  const data: DiscogsSearchResponse = await response.json()
  return data.results
}

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  if (!supabaseUrl || !supabaseKey) {
    console.error("Supabase credentials not configured")
    process.exit(1)
  }
  
  const supabase = createClient(supabaseUrl, supabaseKey)
  
  // Fetch all albums
  const { data: albums, error } = await supabase
    .from("albums")
    .select("*")
    .order("created_at", { ascending: false })
  
  if (error) {
    console.error("Error fetching albums:", error)
    process.exit(1)
  }
  
  console.log(`Found ${albums.length} albums to sync`)
  
  for (const album of albums) {
    console.log(`\nSearching for: ${album.title} by ${album.artist}`)
    
    // Rate limit: Discogs allows 60 requests per minute for authenticated requests
    await new Promise(resolve => setTimeout(resolve, 1100))
    
    const results = await searchDiscogs(album.title, album.artist)
    
    if (results.length === 0) {
      console.log(`  No results found for ${album.title}`)
      continue
    }
    
    const bestMatch = results[0]
    const titleParts = bestMatch.title.split(" - ")
    const artist = titleParts.length > 1 ? titleParts[0] : album.artist
    const title = titleParts.length > 1 ? titleParts.slice(1).join(" - ") : bestMatch.title
    
    console.log(`  Found: ${title} by ${artist}`)
    console.log(`  Cover: ${bestMatch.cover_image || bestMatch.thumb}`)
    
    // Update album in database
    const { error: updateError } = await supabase
      .from("albums")
      .update({
        title: title,
        artist: artist,
        cover_url: bestMatch.cover_image || bestMatch.thumb || album.cover_url,
      })
      .eq("id", album.id)
    
    if (updateError) {
      console.error(`  Error updating ${album.title}:`, updateError)
    } else {
      console.log(`  Updated successfully!`)
    }
  }
  
  console.log("\nSync complete!")
}

main().catch(console.error)
