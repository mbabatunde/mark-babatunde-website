"use client"

import { useState } from "react"
import { X } from "lucide-react"
import { format } from "date-fns"
import type { Photo } from "@/lib/types"

interface PhotoGridProps {
  photos: Photo[]
}

export function PhotoGrid({ photos }: PhotoGridProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null)

  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {photos.map((photo) => (
          <button
            key={photo.id}
            onClick={() => setSelectedPhoto(photo)}
            className="group aspect-square overflow-hidden rounded-lg bg-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            <img
              src={photo.url}
              alt={photo.caption || "Photo"}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm"
          onClick={() => setSelectedPhoto(null)}
        >
          <button
            onClick={() => setSelectedPhoto(null)}
            className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-6 w-6" />
            <span className="sr-only">Close</span>
          </button>
          
          <div
            className="max-h-[85vh] max-w-[90vw]"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedPhoto.url}
              alt={selectedPhoto.caption || "Photo"}
              className="max-h-[80vh] rounded-lg object-contain"
            />
            {(selectedPhoto.caption || selectedPhoto.taken_at) && (
              <div className="mt-4 text-center">
                {selectedPhoto.caption && (
                  <p className="text-foreground">{selectedPhoto.caption}</p>
                )}
                {selectedPhoto.taken_at && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {format(new Date(selectedPhoto.taken_at), "MMMM d, yyyy")}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
