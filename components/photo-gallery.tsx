"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { GalleryHorizontal, LayoutGrid } from "lucide-react"
import { PhotoCarousel } from "@/components/photo-carousel"
import { PhotoGrid } from "@/components/photo-grid"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { useReturnFocus } from "@/hooks/use-return-focus"
import { formatDate } from "@/lib/dates"
import { photoSources } from "@/lib/image"
import type { SizedPhoto } from "@/lib/types"
import { cn } from "@/lib/utils"

export type PhotoView = "grid" | "carousel"

export function photoLabel(photo: SizedPhoto) {
  return photo.caption || (photo.taken_at ? `Photo from ${formatDate(photo.taken_at, "long")}` : "Photo")
}

const VIEWS = [
  { value: "carousel", label: "Carousel", icon: GalleryHorizontal },
  { value: "grid", label: "Grid", icon: LayoutGrid },
] as const

/** Reads the view from ?view=: the carousel unless the link asks for the grid. */
export function PhotoGalleryFromUrl({ photos }: { photos: SizedPhoto[] }) {
  const view: PhotoView = useSearchParams().get("view") === "grid" ? "grid" : "carousel"
  return <PhotoGallery photos={photos} view={view} />
}

export function PhotoGallery({ photos, view }: { photos: SizedPhoto[]; view: PhotoView }) {
  const [open, setOpen] = useState<SizedPhoto | null>(null)
  const { remember, onCloseAutoFocus } = useReturnFocus()

  function choose(next: PhotoView) {
    const url = new URL(window.location.href)
    if (next === "carousel") url.searchParams.delete("view")
    else url.searchParams.set("view", next)
    // Next.js picks this up in useSearchParams without a navigation.
    window.history.replaceState(null, "", url)
  }

  return (
    <>
      <div className="mb-6 flex justify-end">
        <div role="group" aria-label="Photo layout" className="inline-flex rounded-full border border-border bg-card p-1">
          {VIEWS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() => choose(value)}
              className={cn(
                "inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground pointer-coarse:min-h-11",
                view === value && "bg-secondary text-foreground"
              )}
            >
              <Icon className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {view === "carousel" ? (
        <PhotoCarousel photos={photos} onOpen={setOpen} hold={open !== null} />
      ) : (
        <PhotoGrid photos={photos} onOpen={setOpen} />
      )}

      <Dialog open={open !== null} onOpenChange={(next) => !next && setOpen(null)}>
        <DialogContent
          onOpenAutoFocus={remember}
          onCloseAutoFocus={onCloseAutoFocus}
          className="max-w-[min(92vw,64rem)] gap-3 border-0 bg-transparent p-0 shadow-none sm:max-w-[min(92vw,64rem)] [&>button]:text-white">
          {open && (
            <>
              <DialogTitle className="sr-only">{photoLabel(open)}</DialogTitle>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                // Full size here, but never wider than the dialog (64rem, 92vw on smaller screens).
                {...photoSources(open, "(min-width: 1112px) 1024px, 92vw")}
                alt={photoLabel(open)}
                width={open.width}
                height={open.height}
                className="mx-auto max-h-[80svh] w-auto rounded-md object-contain"
              />
              <DialogDescription className="text-center text-white/80">
                {open.caption ?? (open.taken_at ? formatDate(open.taken_at, "long") : "")}
              </DialogDescription>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
