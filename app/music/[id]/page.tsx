import { PageWrapper } from "@/components/page-wrapper"
import { createPublicClient } from "@/lib/supabase/public"
import { format } from "date-fns"
import { Row, Rows, Section, Sections } from "@/components/section"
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
    <PageWrapper title={album.title} parents={[{ href: "/music", label: "Music" }]}>
      <Sections>
        <Section>
          {album.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              decoding="async"
              src={album.cover_url}
              alt={`Cover of ${album.title}`}
              className="media-frame aspect-square w-full max-w-60 rounded-md bg-muted object-cover"
            />
          ) : (
            <div className="grid aspect-square w-full max-w-60 place-items-center rounded-md bg-muted text-muted-foreground">
              No cover
            </div>
          )}
        </Section>
        <Section title="Details">
          <dl className="space-y-1.5">
            {details.map(([term, value]) => (
              <div key={term} className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4">
                <dt className="text-muted-foreground">{term}</dt>
                <dd className="tabular">{value}</dd>
              </div>
            ))}
          </dl>
        </Section>
        {album.notes && (
          <Section title="Notes">
            <p className="leading-[1.4rem] text-pretty">{album.notes}</p>
          </Section>
        )}
        {album.apple_music_url && (
          <Section title="Listen">
            <Rows>
              <Row href={album.apple_music_url} title="Apple Music" meta="↗" />
            </Rows>
          </Section>
        )}
      </Sections>
    </PageWrapper>
  )
}
