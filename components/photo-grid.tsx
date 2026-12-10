"use client"

import { useState } from "react"
import { format } from "date-fns"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import type { Photo } from "@/lib/types"

const FIRST_ROW = 3

function photoLabel(photo: Photo) {
  return photo.caption || (photo.taken_at ? `Photo from ${format(new Date(photo.taken_at), "MMMM d, yyyy")}` : "Photo")
}

export function PhotoGrid({ photos }: { photos: Photo[] }) {
  const [selected, setSelected] = useState<Photo | null>(null)

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
        {photos.map((photo, i) => (
          <li key={photo.id}>
            <button
              type="button"
              onClick={() => setSelected(photo)}
              className="group block w-full text-left"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                // The first row is above the fold: load it right away, the
                // first photo (the likely largest paint) ahead of the rest.
                loading={i < FIRST_ROW ? undefined : "lazy"}
                fetchPriority={i === 0 ? "high" : undefined}
                decoding="async"
                width={400}
                height={500}
                src={photo.url}
                alt={photoLabel(photo)}
                className="media-frame aspect-4/5 h-auto w-full rounded-lg bg-muted object-cover transition-opacity duration-200 group-hover:opacity-90"
              />
              {photo.taken_at && (
                <time dateTime={photo.taken_at} className="tabular mt-2 block text-sm text-muted-foreground">
                  {format(new Date(photo.taken_at), "MMM d, yyyy")}
                </time>
              )}
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-[min(92vw,64rem)] gap-3 border-0 bg-transparent p-0 shadow-none sm:max-w-[min(92vw,64rem)] [&>button]:text-white">
          {selected && (
            <>
              <DialogTitle className="sr-only">{photoLabel(selected)}</DialogTitle>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selected.url}
                alt={photoLabel(selected)}
                className="max-h-[80svh] w-full rounded-md object-contain"
              />
              <DialogDescription className="text-center text-white/80">
                {selected.caption ??
                  (selected.taken_at ? format(new Date(selected.taken_at), "MMMM d, yyyy") : "")}
              </DialogDescription>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
