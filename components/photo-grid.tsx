"use client"

import { useState } from "react"
import { X, Calendar } from "lucide-react"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import type { Photo } from "@/lib/types"

interface PhotoGridProps {
  photos: Photo[]
}

export function PhotoGrid({ photos }: PhotoGridProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null)

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((photo) => (
          <button
            key={photo.id}
            onClick={() => setSelectedPhoto(photo)}
            className="group aspect-square overflow-hidden rounded-xl bg-muted shadow-sm transition-all hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            <img
              src={photo.url}
              alt={photo.caption || "Photo"}
              className="size-full object-cover transition-all duration-300 group-hover:scale-105 group-hover:brightness-105"
            />
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-xl"
          onClick={() => setSelectedPhoto(null)}
        >
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedPhoto(null)}
            className="absolute right-4 top-4 size-10 rounded-xl"
          >
            <X className="size-5" />
            <span className="sr-only">Close</span>
          </Button>
          
          <div
            className="max-h-[85vh] max-w-[90vw]"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedPhoto.url}
              alt={selectedPhoto.caption || "Photo"}
              className="max-h-[80vh] rounded-xl object-contain shadow-2xl"
            />
            {(selectedPhoto.caption || selectedPhoto.taken_at) && (
              <div className="mt-4 text-center">
                {selectedPhoto.caption && (
                  <p className="font-medium text-foreground">{selectedPhoto.caption}</p>
                )}
                {selectedPhoto.taken_at && (
                  <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
                    <Calendar className="size-3.5" />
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
