import type { Metadata } from "next"
import { PageWrapper } from "@/components/page-wrapper"
import { PhotoGrid } from "@/components/photo-grid"
import { createPublicClient } from "@/lib/supabase/public"
import type { Photo } from "@/lib/types"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

export const metadata: Metadata = {
  title: "Photos",
  description: "A collection of moments captured through my lens.",
}

async function getPhotos(): Promise<Photo[]> {
  const supabase = createPublicClient()
  const { data, error } = await supabase.from("photos").select("*").order("taken_at", { ascending: false })
  if (error) console.error("Could not load photos:", error.message)
  return data || []
}

export default async function PhotosPage() {
  const photos = await getPhotos()

  return (
    <PageWrapper title="Photos" description="A collection of moments captured through my lens.">
      {photos.length > 0 ? (
        <PhotoGrid photos={photos} />
      ) : (
        <p className="text-center text-muted-foreground">Photos will show up here once they&apos;re uploaded.</p>
      )}
    </PageWrapper>
  )
}
