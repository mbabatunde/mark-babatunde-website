import type { MetadataRoute } from "next"
import { getAllPosts } from "@/lib/all-posts"
import { getAlbums } from "@/lib/albums"
import { SITE_URL } from "@/lib/metadata"

// Database posts can be published without a deploy, so rebuild hourly.
export const revalidate = 3600

const SECTIONS = ["", "/writing", "/projects", "/books", "/music", "/photos", "/travel", "/activity"]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts()
  return [
    ...SECTIONS.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...posts.map((post) => ({ url: `${SITE_URL}/writing/${post.slug}`, lastModified: post.created_at })),
    ...getAlbums().map((album) => ({ url: `${SITE_URL}/music/${album.slug}` })),
  ]
}
