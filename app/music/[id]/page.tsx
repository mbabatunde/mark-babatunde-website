import { PageWrapper } from "@/components/page-wrapper"
import { createClient } from "@/lib/supabase/server"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Music, Star } from "lucide-react"
import { notFound } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"
import type { Album } from "@/lib/types"

interface Props {
  params: Promise<{ id: string }>
}

async function getAlbum(id: string): Promise<Album | null> {
  const supabase = await createClient()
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
    <div className="flex items-center gap-1">
      {stars.map((star) => {
        const isFull = rating !== null && star <= Math.floor(rating)
        const isHalf = rating !== null && !isFull && star === Math.ceil(rating) && rating % 1 !== 0
        
        return (
          <div key={star} className="relative">
            {/* Background star (empty) */}
            <Star className="size-6 text-muted-foreground/30" />
            {/* Filled star overlay */}
            {isFull && (
              <Star className="absolute inset-0 size-6 fill-yellow-400 text-yellow-400" />
            )}
            {/* Half-filled star overlay */}
            {isHalf && (
              <div className="absolute inset-0 overflow-hidden" style={{ width: '50%' }}>
                <Star className="size-6 fill-yellow-400 text-yellow-400" />
              </div>
            )}
          </div>
        )
      })}
      {rating !== null && (
        <span className="ml-2 text-sm text-muted-foreground">{rating}/5</span>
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
      <div className="mb-8">
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link href="/music" className="gap-2">
            <ArrowLeft className="size-4" />
            Back to Music
          </Link>
        </Button>
      </div>

      <div className="flex flex-col gap-8 md:flex-row md:gap-12">
        {/* Album Cover */}
        <div className="shrink-0">
          <Card className="overflow-hidden border-0 shadow-xl">
            {album.cover_url ? (
              <img
                src={album.cover_url}
                alt={album.title}
                className="size-64 object-cover md:size-80"
              />
            ) : (
              <div className="flex size-64 items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5 md:size-80">
                <Music className="size-20 text-primary/50" />
              </div>
            )}
          </Card>
        </div>

        {/* Album Info */}
        <div className="flex flex-col justify-center">
          <p className="mb-2 text-sm font-medium uppercase tracking-wider text-muted-foreground">
            Album
          </p>
          <h1 className="mb-2 text-3xl font-bold tracking-tight md:text-4xl">
            {album.title}
          </h1>
          <p className="mb-6 text-xl text-muted-foreground">{album.artist}</p>

          <div className="mb-6">
            <p className="mb-2 text-sm font-medium text-muted-foreground">
              My Rating
            </p>
            <StarRating rating={album.rating} />
            {!album.rating && (
              <p className="mt-1 text-sm text-muted-foreground">Not rated yet</p>
            )}
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Listened in {listenedDate}
            </p>
          </div>

          {album.notes && (
            <div className="mt-6 rounded-lg bg-muted/50 p-4">
              <p className="text-sm leading-relaxed text-foreground/80">
                {album.notes}
              </p>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  )
}
