/**
 * Sync albums from markdown files to Supabase
 * 
 * This script reads markdown files from content/albums/ and syncs them to the database,
 * fetching album covers and metadata from Discogs.
 * 
 * Usage: node --env-file-if-exists=/vercel/share/.env.project scripts/sync-markdown-albums.ts
 */

import fs from "fs"
import path from "path"
import matter from "gray-matter"
import { createClient } from "@supabase/supabase-js"

const DISCOGS_KEY = process.env.DISCOGS_CONSUMER_KEY
const DISCOGS_SECRET = process.env.DISCOGS_CONSUMER_SECRET
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!DISCOGS_KEY || !DISCOGS_SECRET) {
  console.error("Missing Discogs credentials")
  process.exit(1)
}

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error("Missing Supabase credentials")
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

const albumsDirectory = path.join(process.cwd(), "content/albums")

interface AlbumFrontmatter {
  title: string
  artist: string
  rating?: number
  listenedAt?: string
  notes?: string
  discogsId?: string
  discogsType?: "master" | "release"
}

interface DiscogsResult {
  title: string
  artists: Array<{ name: string }>
  images?: Array<{ uri: string; type: string }>
  year?: number
}

async function fetchFromDiscogs(id: string, type: "master" | "release"): Promise<DiscogsResult | null> {
  const url = `https://api.discogs.com/${type}s/${id}`
  
  const res = await fetch(url, {
    headers: {
      Authorization: `Discogs key=${DISCOGS_KEY}, secret=${DISCOGS_SECRET}`,
      "User-Agent": "MarkBabatundeWebsite/1.0",
    },
  })

  if (!res.ok) {
    console.error(`Failed to fetch ${type} ${id}: ${res.status}`)
    return null
  }

  return res.json()
}

async function searchDiscogs(query: string): Promise<DiscogsResult | null> {
  const url = `https://api.discogs.com/database/search?q=${encodeURIComponent(query)}&type=master&per_page=1`
  
  const res = await fetch(url, {
    headers: {
      Authorization: `Discogs key=${DISCOGS_KEY}, secret=${DISCOGS_SECRET}`,
      "User-Agent": "MarkBabatundeWebsite/1.0",
    },
  })

  if (!res.ok) {
    console.error(`Search failed for "${query}": ${res.status}`)
    return null
  }

  const data = await res.json()
  
  if (!data.results?.[0]?.master_id) {
    return null
  }

  // Fetch the full master data
  return fetchFromDiscogs(data.results[0].master_id.toString(), "master")
}

async function syncAlbum(fileName: string): Promise<void> {
  const fullPath = path.join(albumsDirectory, fileName)
  const fileContents = fs.readFileSync(fullPath, "utf8")
  const { data } = matter(fileContents)
  const frontmatter = data as AlbumFrontmatter

  console.log(`\nProcessing: ${frontmatter.title} by ${frontmatter.artist}`)

  let discogsData: DiscogsResult | null = null

  // If discogsId is provided, fetch directly
  if (frontmatter.discogsId) {
    const type = frontmatter.discogsType || "master"
    console.log(`  Fetching from Discogs ${type} ID: ${frontmatter.discogsId}`)
    discogsData = await fetchFromDiscogs(frontmatter.discogsId, type)
  } else {
    // Search by title and artist
    const query = `${frontmatter.title} ${frontmatter.artist}`
    console.log(`  Searching Discogs for: ${query}`)
    discogsData = await searchDiscogs(query)
  }

  if (!discogsData) {
    console.log(`  Could not find album on Discogs, using provided data only`)
  }

  // Get the best cover image
  const coverUrl = discogsData?.images?.[0]?.uri || null
  const title = discogsData?.title?.split(" - ")?.[1] || discogsData?.title || frontmatter.title
  const artist = discogsData?.artists?.[0]?.name?.replace(/\s*\(\d+\)$/, "") || frontmatter.artist

  console.log(`  Title: ${title}`)
  console.log(`  Artist: ${artist}`)
  console.log(`  Cover: ${coverUrl ? "Found" : "Not found"}`)

  // Check if album exists
  const { data: existing } = await supabase
    .from("albums")
    .select("id")
    .eq("title", title)
    .eq("artist", artist)
    .maybeSingle()

  const albumData = {
    title,
    artist,
    cover_url: coverUrl,
    rating: frontmatter.rating || null,
    listened_at: frontmatter.listenedAt || new Date().toISOString().split("T")[0],
    notes: frontmatter.notes || null,
  }

  if (existing) {
    console.log(`  Updating existing album...`)
    await supabase.from("albums").update(albumData).eq("id", existing.id)
  } else {
    console.log(`  Creating new album...`)
    await supabase.from("albums").insert(albumData)
  }

  console.log(`  Done!`)
  
  // Rate limiting - Discogs allows 60 requests per minute
  await new Promise((resolve) => setTimeout(resolve, 1100))
}

async function main() {
  console.log("Syncing albums from markdown files...")
  console.log(`Directory: ${albumsDirectory}`)

  if (!fs.existsSync(albumsDirectory)) {
    console.log("No albums directory found. Creating...")
    fs.mkdirSync(albumsDirectory, { recursive: true })
    console.log("Created content/albums/ - add .md files to sync albums")
    return
  }

  const files = fs.readdirSync(albumsDirectory).filter((f) => f.endsWith(".md"))

  if (files.length === 0) {
    console.log("No markdown files found in content/albums/")
    return
  }

  console.log(`Found ${files.length} album(s) to sync`)

  for (const file of files) {
    await syncAlbum(file)
  }

  console.log("\nSync complete!")
}

main().catch(console.error)
