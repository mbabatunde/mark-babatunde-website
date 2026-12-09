import { PageHero } from "@/components/hero"
import { IMAGES } from "@/lib/imagery"
import { PageWrapper } from "@/components/page-wrapper"
import { createPublicClient } from "@/lib/supabase/public"
import { PhotoGrid } from "@/components/photo-grid"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Camera } from "lucide-react"
import type { Metadata } from "next"
import type { Photo } from "@/lib/types"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

export const metadata: Metadata = {
  title: "Photos",
  description: "A collection of moments captured through my lens.",
}

async function getPhotos(): Promise<Photo[]> {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from("photos")
    .select("*")
    .order("taken_at", { ascending: false })
  return data || []
}

export default async function PhotosPage() {
  const photos = await getPhotos()

  return (
    <PageWrapper hero={<PageHero image={IMAGES.lens} eyebrow="A collection of moments captured through my lens" title="Photos" />}>

      {photos.length > 0 ? (
        <PhotoGrid photos={photos} />
      ) : (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Camera aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>No photos yet</EmptyTitle>
            <EmptyDescription>Photos will show up here once they're uploaded.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </PageWrapper>
  )
}
