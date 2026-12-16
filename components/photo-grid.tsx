"use client"

import { formatDate } from "@/lib/dates"
import { photoLabel } from "@/components/photo-gallery"
import { photoSources } from "@/lib/image"
import type { SizedPhoto } from "@/lib/types"

const FIRST_ROW = 3

/** Every photo at its own shape: nothing is cropped. */
export function PhotoGrid({ photos, onOpen }: { photos: SizedPhoto[]; onOpen: (photo: SizedPhoto) => void }) {
  return (
    <ul className="grid grid-cols-2 items-start gap-x-4 gap-y-6 sm:grid-cols-3">
      {photos.map((photo, i) => (
        <li key={photo.id}>
          <button type="button" onClick={() => onOpen(photo)} className="press group block w-full rounded-lg text-left">
            <span className="media-frame block overflow-hidden rounded-lg bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                // The first row is above the fold: load it right away, the
                // first photo (the likely largest paint) ahead of the rest.
                loading={i < FIRST_ROW ? undefined : "lazy"}
                fetchPriority={i === 0 ? "high" : undefined}
                decoding="async"
                width={photo.width}
                height={photo.height}
                // Two columns on phones, three in the 48rem column above that.
                {...photoSources(photo, "(min-width: 768px) 240px, (min-width: 640px) 33vw, 50vw")}
                alt={photoLabel(photo)}
                style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
                className="h-auto w-full object-contain transition-transform duration-300 ease-(--ease-out) motion-safe:group-hover:scale-[1.02]"
              />
            </span>
            {photo.taken_at && (
              <time
                dateTime={photo.taken_at}
                className="tabular mt-2 block text-sm text-muted-foreground transition-colors group-hover:text-foreground"
              >
                {formatDate(photo.taken_at)}
              </time>
            )}
          </button>
        </li>
      ))}
    </ul>
  )
}
