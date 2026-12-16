import { PageWrapper } from "@/components/page-wrapper"
import { formatDate } from "@/lib/dates"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { imageSources } from "@/lib/image"
import { pageMetadata } from "@/lib/metadata"
import { BackLink } from "@/components/back-link"
import { BrandIcon } from "@/components/brand-icon"
import { StarRating } from "@/components/star-rating"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { getAlbum, getAlbums, listenLinks, type Album } from "@/lib/albums"

// Every album page is built ahead of time from content/albums.ts.
export const dynamicParams = false

export function generateStaticParams() {
  return getAlbums().map((album) => ({ id: album.slug }))
}

interface Props {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const album = getAlbum(id)

  if (!album) {
    return { title: "Album not found" }
  }

  return pageMetadata({
    title: `${album.title} by ${album.artist}`,
    description: `${album.title} by ${album.artist}, from my album log, with links to listen on each streaming service.`,
    path: `/music/${id}`,
    openGraph: { type: "music.album" },
  })
}

/** The album's app icons, all the same size, each naming its app on hover. */
function ListenLinks({ album }: { album: Album }) {
  const links = listenLinks(album)
  if (links.length === 0) return null
  return (
    <ul aria-label={`Listen to ${album.title}`} className="mt-6 flex items-center justify-center gap-2">
      {links.map((link) => (
        <li key={link.service}>
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Listen on ${link.name}`}
                className="press grid size-11 place-items-center rounded-full border border-border bg-card hover:border-input hover:bg-secondary active:bg-secondary"
              >
                <BrandIcon brand={link.brand} colored className="size-5" />
              </a>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={6}>{link.name}</TooltipContent>
          </Tooltip>
        </li>
      ))}
    </ul>
  )
}

export default async function AlbumPage({ params }: Props) {
  const { id } = await params
  const album = getAlbum(id)

  if (!album) {
    notFound()
  }

  const details: [string, React.ReactNode][] = [
    ["Artist", album.artist],
    ["Listened", formatDate(album.listenedOn, "longMonthYear")],
    ["Rating", album.rating !== undefined ? <StarRating rating={album.rating} /> : "Not rated yet"],
  ]

  return (
    <PageWrapper>
      <div className="pt-6 sm:pt-10">
        <BackLink showLabel />
      </div>
      <div className="flex flex-col items-center pt-4 text-center sm:pt-2">
        {album.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            {...imageSources(album.cover, 256, 256, "256px")}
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
        <ListenLinks album={album} />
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

    </PageWrapper>
  )
}
