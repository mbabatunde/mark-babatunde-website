import { PageWrapper } from "@/components/page-wrapper"
import { createClient } from "@/lib/supabase/server"
import { PhotoGrid } from "@/components/photo-grid"
import type { Metadata } from "next"
import type { Photo } from "@/lib/types"

export const metadata: Metadata = {
  title: "Photos",
  description: "A collection of moments captured through my lens.",
}

async function getPhotos(): Promise<Photo[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("photos")
    .select("*")
    .order("created_at", { ascending: false })
  return data || []
}

export default async function PhotosPage() {
  const photos = await getPhotos()

  return (
    <PageWrapper>
      <header className="mb-8">
        <h1 className="mb-2 text-2xl font-semibold tracking-tight text-foreground">
          Photos
        </h1>
        <p className="text-muted-foreground">
          A collection of moments captured through my lens.
        </p>
      </header>

      {photos.length > 0 ? (
        <PhotoGrid photos={photos} />
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="mb-2 text-lg font-medium text-foreground">No photos yet</p>
          <p className="text-sm text-muted-foreground">
            Photos will appear here once uploaded.
          </p>
        </div>
      )}
    </PageWrapper>
  )
}
