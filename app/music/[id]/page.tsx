import { PageWrapper } from "@/components/page-wrapper"
import { createPublicClient } from "@/lib/supabase/public"
import { ArrowLeft, Music, Star } from "lucide-react"
import { notFound } from "next/navigation"
import Link from "next/link"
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

function StarRating({ rating }: { rating: number | null }) {
  const stars = [1, 2, 3, 4, 5]
  
  return (
    <div role="img" className="flex items-center gap-1" aria-label={rating === null ? "Not rated" : `Rated ${rating} out of 5`}>
      {stars.map((star) => {
        // Fraction of this star that should be filled (0 to 1)
        const fillFraction =
          rating === null ? 0 : Math.max(0, Math.min(1, rating - (star - 1)))

        return (
          <div key={star} className="relative">
            {/* Background star (empty) */}
            <Star className="size-5 text-border" strokeWidth={1.5} />
            {/* Filled star overlay clipped to the fill fraction */}
            {fillFraction > 0 && (
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fillFraction * 100}%` }}
              >
                <Star className="size-5 fill-signal text-signal" strokeWidth={1.5} />
              </div>
            )}
          </div>
        )
      })}
      {rating !== null && (
        <span className="meta-mono ml-2">{rating}/5</span>
      )}
    </div>
  )
}

export default async function AlbumPage({ params }: Props) {
  const { id } = await params
  const album = await getAlbum(id)

  if (!album) {
    notFound()
  }

  const listenedDate = new Date(album.listened_at).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  })

  return (
    <PageWrapper>
      <Link href="/music" className="subtle-link mb-10 text-sm">
        <ArrowLeft className="size-4" strokeWidth={1.5} aria-hidden="true" />
        Music
      </Link>

      <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:gap-10">
        {album.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            decoding="async"
            src={album.cover_url}
            alt={`Cover of ${album.title}`}
            className="media-frame size-56 shrink-0 rounded-md bg-muted object-cover sm:size-64"
          />
        ) : (
          <div className="grid size-56 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground sm:size-64">
            <Music className="size-12" strokeWidth={1.5} aria-hidden="true" />
          </div>
        )}

        <div className="min-w-0">
          <p className="eyebrow">Album log · {listenedDate}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-balance">{album.title}</h1>
          <p className="mt-1 text-lg text-muted-foreground">{album.artist}</p>
          <div className="mt-5">
            {album.rating !== null ? (
              <StarRating rating={album.rating} />
            ) : (
              <p className="meta">Not rated yet</p>
            )}
          </div>
        </div>
      </div>

      {album.notes && (
        <p className="mt-10 max-w-prose text-[0.9375rem] leading-7 text-pretty">{album.notes}</p>
      )}
    </PageWrapper>
  )
}
