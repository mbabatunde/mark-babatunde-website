import { ALBUMS } from "@/content/albums"
import type { Brand } from "@/components/brand-icon"
import { slugify, checkEntries, type CalendarDate } from "@/lib/content"

/** One album in content/albums.ts. Only title, artist and listenedOn are required. */
export interface AlbumEntry {
  title: string
  artist: string
  /** The day you listened, as "YYYY-MM-DD". */
  listenedOn: CalendarDate
  /** Out of 5, in steps of 0.25 (4.5, 3.75…). Leave out if not rated. */
  rating?: number
  /** A path under public/, e.g. "/covers/albums/octane.jpg". */
  cover?: string
  /** The album's page on each service it's on. Services left out aren't shown. */
  links?: Partial<Record<StreamingService, string>>
  notes?: string
  /** The page address, /music/<slug>. Made from the title when left out. */
  slug?: string
}

export type StreamingService = "spotify" | "appleMusic" | "youtubeMusic" | "soundcloud"

const SERVICES: { service: StreamingService; name: string; brand: Brand }[] = [
  { service: "spotify", name: "Spotify", brand: "Spotify" },
  { service: "appleMusic", name: "Apple Music", brand: "AppleMusic" },
  { service: "youtubeMusic", name: "YouTube Music", brand: "YouTubeMusic" },
  { service: "soundcloud", name: "SoundCloud", brand: "SoundCloud" },
]

/** The services an album is on, in a fixed order, with its page on each. */
export function listenLinks(album: AlbumEntry) {
  return SERVICES.flatMap(({ service, name, brand }) => {
    const url = album.links?.[service]
    return url ? [{ service, name, brand, url }] : []
  })
}

export interface Album extends AlbumEntry {
  slug: string
}

const albums: Album[] = checkEntries(
  "content/albums.ts",
  ALBUMS.map((album) => ({ ...album, slug: album.slug ?? slugify(album.title) }))
).sort((a, b) => b.listenedOn.localeCompare(a.listenedOn))

/** Every logged album, most recently listened first. */
export function getAlbums(): Album[] {
  return albums
}

export function getAlbum(slug: string): Album | null {
  return albums.find((album) => album.slug === slug) ?? null
}
