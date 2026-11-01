import { PageHeader } from "@/components/page-header"
import { PageWrapper } from "@/components/page-wrapper"
import { createPublicClient } from "@/lib/supabase/public"
import { PhotoGrid } from "@/components/photo-grid"
import { Card, CardContent } from "@/components/ui/card"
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
    <PageWrapper>
      <PageHeader eyebrow="A collection of moments captured through my lens" title="Photos" />

      {photos.length > 0 ? (
        <PhotoGrid photos={photos} />
      ) : (
        <Card className="border-dashed bg-transparent">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-muted">
              <Camera className="size-6 text-muted-foreground" />
            </div>
            <p className="mb-1 font-medium">No photos yet</p>
            <p className="text-sm text-muted-foreground">
              Photos will appear here once uploaded.
            </p>
          </CardContent>
        </Card>
      )}
    </PageWrapper>
  )
}
