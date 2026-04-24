import fs from "fs"
import path from "path"
import matter from "gray-matter"

const albumsDirectory = path.join(process.cwd(), "content/albums")

export interface MarkdownAlbum {
  slug: string
  title: string
  artist: string
  rating?: number
  listenedAt?: string
  notes?: string
  discogsId?: string
  discogsType?: "master" | "release"
}

/**
 * Get all albums from markdown files in content/albums/
 * 
 * Markdown format:
 * ---
 * title: "Album Title"
 * artist: "Artist Name"
 * rating: 4
 * listenedAt: "2026-04-24"
 * notes: "Great album!"
 * discogsId: "4142545"
 * discogsType: "master"
 * ---
 */
export function getMarkdownAlbums(): MarkdownAlbum[] {
  if (!fs.existsSync(albumsDirectory)) {
    return []
  }

  const fileNames = fs.readdirSync(albumsDirectory)
  const albums = fileNames
    .filter((fileName) => fileName.endsWith(".md"))
    .map((fileName) => {
      const slug = fileName.replace(/\.md$/, "")
      const fullPath = path.join(albumsDirectory, fileName)
      const fileContents = fs.readFileSync(fullPath, "utf8")
      const { data } = matter(fileContents)

      return {
        slug,
        title: data.title || slug,
        artist: data.artist || "Unknown Artist",
        rating: data.rating,
        listenedAt: data.listenedAt,
        notes: data.notes,
        discogsId: data.discogsId,
        discogsType: data.discogsType || "master",
      } as MarkdownAlbum
    })

  return albums
}

export function getMarkdownAlbumBySlug(slug: string): MarkdownAlbum | null {
  const fullPath = path.join(albumsDirectory, `${slug}.md`)
  
  if (!fs.existsSync(fullPath)) {
    return null
  }

  const fileContents = fs.readFileSync(fullPath, "utf8")
  const { data } = matter(fileContents)

  return {
    slug,
    title: data.title || slug,
    artist: data.artist || "Unknown Artist",
    rating: data.rating,
    listenedAt: data.listenedAt,
    notes: data.notes,
    discogsId: data.discogsId,
    discogsType: data.discogsType || "master",
  }
}
