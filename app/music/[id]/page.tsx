import { PageWrapper } from "@/components/page-wrapper"
import { createPublicClient } from "@/lib/supabase/public"
import { format } from "date-fns"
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
    ["Listened", format(new Date(album.listened_at), "MMMM yyyy")],
    ["Rating", album.rating !== null ? `${album.rating} out of 5` : "Not rated yet"],
  ]

  return (
    <PageWrapper>
      <div className="flex flex-col items-center pt-10 text-center sm:pt-16">
        {album.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            decoding="async"
            src={album.cover_url}
            alt={`Cover of ${album.title}`}
            className="media-frame aspect-square w-full max-w-64 rounded-xl bg-muted object-cover"
          />
        ) : (
          <div className="grid aspect-square w-full max-w-64 place-items-center rounded-xl bg-muted text-sm text-muted-foreground">
            No cover
          </div>
        )}
        <h1 className="mt-8 text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl">{album.title}</h1>
        <p className="mt-2 text-muted-foreground">{album.artist}</p>
      </div>

      <dl className="mt-12 divide-y divide-border border-y border-border">
        {details.map(([term, value]) => (
          <div key={term} className="flex justify-between gap-4 py-3.5 text-sm">
            <dt className="text-muted-foreground">{term}</dt>
            <dd className="tabular">{value}</dd>
          </div>
        ))}
      </dl>

      {album.notes && <p className="mt-10 leading-7 text-pretty">{album.notes}</p>}

      <p className="mt-10 flex justify-center gap-6 text-sm">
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
