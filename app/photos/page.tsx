import { PageWrapper } from "@/components/page-wrapper"
import { createClient } from "@/lib/supabase/server"
import { PhotoGrid } from "@/components/photo-grid"
import { Card, CardContent } from "@/components/ui/card"
import { Camera } from "lucide-react"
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
      <header className="mb-10">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/5">
            <Camera className="size-5 text-primary" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Photos</h1>
        </div>
        <p className="max-w-md text-muted-foreground">
          A collection of moments captured through my lens.
        </p>
      </header>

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
