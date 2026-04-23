import { ExternalLink, Music } from "lucide-react"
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
            <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-muted shadow-sm transition-all group-hover:shadow-md">
              {album.cover_url ? (
                <img
                  src={album.cover_url}
                  alt={album.title}
                  className="size-full object-cover transition-all duration-300 group-hover:scale-105 group-hover:brightness-105"
                />
              ) : (
                <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                  <Music className="size-10 text-primary/50" />
                </div>
              )}
              {album.apple_music_url && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/70 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                  <div className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
                    <ExternalLink className="size-4" />
                  </div>
                </div>
              )}
            </div>
            <h3 className="truncate text-sm font-medium text-foreground">
              {album.title}
            </h3>
            <p className="truncate text-xs text-muted-foreground">
              {album.artist}
            </p>
          </a>
          {album.notes && (
            <p className="mt-1.5 text-xs text-muted-foreground/80 line-clamp-2">
              {album.notes}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
