import { PageWrapper } from "@/components/page-wrapper"
import { createClient } from "@/lib/supabase/server"
import { AlbumGrid } from "@/components/album-grid"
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
      <header className="mb-8">
        <h1 className="mb-2 text-2xl font-semibold tracking-tight text-foreground">
          Music
        </h1>
        <p className="text-muted-foreground">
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
                <h2 className="mb-4 text-lg font-medium text-foreground">
                  {monthName}
                </h2>
                <AlbumGrid albums={albumsByMonth[monthKey]} />
              </section>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="mb-2 text-lg font-medium text-foreground">No albums yet</p>
          <p className="text-sm text-muted-foreground">
            Add albums you&apos;ve been listening to.
          </p>
        </div>
      )}
    </PageWrapper>
  )
}
