import { Suspense } from "react"
import type { Metadata } from "next"
import { pageMetadata } from "@/lib/metadata"
import { PageWrapper } from "@/components/page-wrapper"
import { PhotoGallery, PhotoGalleryFromUrl } from "@/components/photo-gallery"
import { getImageSize } from "@/lib/image-size"
import { createPublicClient } from "@/lib/supabase/public"
import type { Photo, SizedPhoto } from "@/lib/types"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

export const metadata: Metadata = pageMetadata({
  title: "Photos",
  description: "A collection of moments captured through my lens.",
  path: "/photos",
})

async function getPhotos(): Promise<SizedPhoto[]> {
  const supabase = createPublicClient()
  const { data, error } = await supabase.from("photos").select("*").order("taken_at", { ascending: false })
  if (error) console.error("Could not load photos:", error.message)
  const photos: Photo[] = data ?? []
  return Promise.all(photos.map(async (photo) => ({ ...photo, ...(await getImageSize(photo.url)) })))
}

export default async function PhotosPage() {
  const photos = await getPhotos()

  return (
    <PageWrapper title="Photos" description="A collection of moments captured through my lens.">
      {photos.length > 0 ? (
        // The view lives in the URL (?view=grid). Until the URL is read, the
        // carousel shows, so the prerendered page is never empty.
        <Suspense fallback={<PhotoGallery photos={photos} view="carousel" />}>
          <PhotoGalleryFromUrl photos={photos} />
        </Suspense>
      ) : (
        <p className="text-center text-muted-foreground">Photos will show up here once they’re uploaded.</p>
      )}
    </PageWrapper>
  )
}
