import { ExternalLink } from "lucide-react"
import type { Album } from "@/lib/types"

interface AlbumGridProps {
  albums: Album[]
}

export function AlbumGrid({ albums }: AlbumGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
      {albums.map((album) => (
        <div key={album.id} className="group">
          <a
            href={album.apple_music_url || "#"}
            target={album.apple_music_url ? "_blank" : undefined}
            rel={album.apple_music_url ? "noopener noreferrer" : undefined}
            className="block"
          >
            <div className="relative mb-2 aspect-square overflow-hidden rounded-lg bg-muted">
              {album.cover_url ? (
                <img
                  src={album.cover_url}
                  alt={album.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  <span className="text-4xl">♪</span>
                </div>
              )}
              {album.apple_music_url && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/60 opacity-0 transition-opacity group-hover:opacity-100">
                  <ExternalLink className="h-6 w-6 text-foreground" />
                </div>
              )}
            </div>
            <h3 className="truncate text-sm font-medium text-foreground">
              {album.title}
            </h3>
            <p className="truncate text-sm text-muted-foreground">
              {album.artist}
            </p>
          </a>
          {album.notes && (
            <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
              {album.notes}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
