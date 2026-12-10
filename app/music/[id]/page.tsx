import { PageWrapper } from "@/components/page-wrapper"
import { formatDate } from "@/lib/dates"
import { createPublicClient } from "@/lib/supabase/public"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import type { Album } from "@/lib/types"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

// No paths up front: each one is rendered on its first visit, then cached
// and refreshed like the rest of the site.
export async function generateStaticParams() {
  return []
}

interface Props {
  params: Promise<{ id: string }>
}

async function getAlbum(id: string): Promise<Album | null> {
  const supabase = createPublicClient()
  const { data } = await supabase
    .from("albums")
    .select("*")
    .eq("id", id)
    .single()
  return data
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const album = await getAlbum(id)
  
  if (!album) {
    return { title: "Album Not Found" }
  }

  return {
    title: `${album.title} by ${album.artist}`,
    description: `Listen to ${album.title} by ${album.artist}`,
  }
}

export default async function AlbumPage({ params }: Props) {
  const { id } = await params
  const album = await getAlbum(id)

  if (!album) {
    notFound()
  }

  const details = [
    ["Artist", album.artist],
    ["Listened", formatDate(album.listened_at, "longMonthYear")],
    ["Rating", album.rating !== null ? `${album.rating} out of 5` : "Not rated yet"],
  ]

  return (
    <PageWrapper>
      <div className="flex flex-col items-center pt-16 text-center sm:pt-24">
        {album.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={album.cover_url}
            width={256}
            height={256}
            // The cover is this page's largest element: fetch it first.
            fetchPriority="high"
            alt={`Cover of ${album.title}`}
            className="media-frame aspect-square w-full max-w-64 rounded-xl bg-muted object-cover"
          />
        ) : (
          <div className="grid aspect-square w-full max-w-64 place-items-center rounded-xl bg-muted text-sm text-muted-foreground">
            No cover
          </div>
        )}
        <h1 className="text-title mt-10 font-semibold">{album.title}</h1>
        <p className="mt-2 text-muted-foreground">{album.artist}</p>
      </div>

      <dl className="mt-16 divide-y divide-border border-y border-border">
        {details.map(([term, value]) => (
          <div key={term} className="flex justify-between gap-4 py-3.5 text-sm">
            <dt className="text-muted-foreground">{term}</dt>
            <dd className="tabular">{value}</dd>
          </div>
        ))}
      </dl>

      {album.notes && <p className="measure mx-auto mt-12 leading-7">{album.notes}</p>}

      <p className="mt-12 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
        <Link href="/music" className="text-link text-muted-foreground">
          Back to Music
        </Link>
        {album.apple_music_url && (
          <a href={album.apple_music_url} target="_blank" rel="noopener noreferrer" className="text-link">
            Listen on Apple Music
          </a>
        )}
      </p>
    </PageWrapper>
  )
}
