import { PageWrapper } from "@/components/page-wrapper"
import { createClient } from "@/lib/supabase/server"
import { AlbumGrid } from "@/components/album-grid"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Music } from "lucide-react"
import type { Metadata } from "next"
import type { Album } from "@/lib/types"

export const metadata: Metadata = {
  title: "Music",
  description: "Albums and music I've been listening to.",
}

async function getAlbums(): Promise<Album[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("albums")
    .select("*")
    .order("listened_at", { ascending: false })
  return data || []
}

export default async function MusicPage() {
  const albums = await getAlbums()

  // Group albums by month
  const albumsByMonth = albums.reduce((acc, album) => {
    const date = new Date(album.listened_at)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
    if (!acc[key]) {
      acc[key] = []
    }
    acc[key].push(album)
    return acc
  }, {} as Record<string, Album[]>)

  const months = Object.keys(albumsByMonth).sort().reverse()

  return (
    <PageWrapper>
      <header className="mb-10">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/5">
            <Music className="size-5 text-primary" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Music</h1>
        </div>
        <p className="max-w-md text-muted-foreground">
          Albums and music I&apos;ve been listening to.
        </p>
      </header>

      {albums.length > 0 ? (
        <div className="space-y-10">
          {months.map((monthKey) => {
            const [year, month] = monthKey.split("-")
            const monthName = new Date(
              parseInt(year),
              parseInt(month) - 1
            ).toLocaleDateString("en-US", { month: "long", year: "numeric" })

            return (
              <section key={monthKey}>
                <div className="mb-4 flex items-center gap-2">
                  <h2 className="text-lg font-semibold">{monthName}</h2>
                  <Badge variant="secondary">{albumsByMonth[monthKey].length}</Badge>
                </div>
                <AlbumGrid albums={albumsByMonth[monthKey]} />
              </section>
            )
          })}
        </div>
      ) : (
        <Card className="border-dashed bg-transparent">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-muted">
              <Music className="size-6 text-muted-foreground" />
            </div>
            <p className="mb-1 font-medium">No albums yet</p>
            <p className="text-sm text-muted-foreground">
              Add albums you&apos;ve been listening to.
            </p>
          </CardContent>
        </Card>
      )}
    </PageWrapper>
  )
}
