import Link from "next/link"
import { ArrowUpRight, ImageIcon } from "lucide-react"
import { formatDate } from "@/lib/dates"
import { getLastPlayedSong } from "@/lib/apple-music"
import { BrandIcon, type Brand } from "@/components/brand-icon"
import { SOCIAL_LINKS } from "@/lib/social"
import { getAllPosts } from "@/lib/all-posts"
import { PageWrapper } from "@/components/page-wrapper"
import { ProjectList } from "@/components/project-list"
import { WavingName } from "@/components/waving-name"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Note, Row, Rows, Section, Sections } from "@/components/section"
import { PROJECTS } from "@/lib/projects"
import { cn } from "@/lib/utils"
import { getAlbums } from "@/lib/albums"
import { getCurrentBook } from "@/lib/books"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

const POSTS_SHOWN = 2
const PROJECTS_SHOWN = 2


/** A slim row in Lately: cover, label and title, linking to the section. */
function LatelyTile({
  href,
  label,
  title,
  art,
  portrait = false,
  brand,
}: {
  href: string
  label: string
  title: string
  art?: string | null
  /** A book cover: shown whole at its 2:3 shape, in the same slot as a square cover. */
  portrait?: boolean
  brand?: Brand
}) {
  return (
    <Link href={href} className="lift group flex min-w-0 items-center gap-3 rounded-lg lg:gap-4">
      {art ? (
        <span className="grid size-9 shrink-0 place-items-center lg:size-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={art}
            alt=""
            width={portrait ? 24 : 36}
            height={36}
            loading="lazy"
            className={cn("media-frame object-cover", portrait ? "aspect-2/3 h-full rounded-xs" : "size-full rounded-sm")}
          />
        </span>
      ) : (
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-sm bg-secondary lg:size-8">
          {brand ? <BrandIcon brand={brand} colored className="size-4" /> : <ImageIcon className="size-4 text-muted-foreground" strokeWidth={1.5} />}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex w-full items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-2xs tracking-wide text-muted-foreground uppercase">
            {brand && <BrandIcon brand={brand} colored className="size-3" />}
            {label}
          </span>
          <ArrowUpRight className="nudge-xy hidden size-3.5 text-muted-foreground sm:block group-hover:text-foreground" strokeWidth={1.75} aria-hidden="true" />
        </span>
        {/* Phones wrap a long title onto a second line rather than cut it off. */}
        <span className="mt-0.5 line-clamp-2 leading-snug font-medium text-pretty sm:block sm:truncate sm:leading-normal lg:mt-1">
          {title}
        </span>
      </span>
    </Link>
  )
}

export default async function HomePage() {
  const [posts, lastPlayed] = await Promise.all([getAllPosts(), getLastPlayedSong()])
  const [album] = getAlbums()
  const book = getCurrentBook()

  return (
    <PageWrapper snug>
      {/* On desktop the whole page fits one screen: a shorter intro with the
          links beside it, then Projects, Writing and Lately in three columns. */}
      <div className="pt-4 pb-12 phone-short:pb-8 phone-tiny:pt-2 phone-tiny:pb-5 sm:pt-12 sm:pb-12 lg:flex lg:items-end lg:justify-between lg:gap-10 lg:pt-6 lg:pb-24 short:pt-0 short:pb-16">
        <div>
          <p className="font-mono text-xs text-muted-foreground">Atlanta, GA · Building for the web</p>
          <WavingName name="Mark Babatunde" />
          <p className="mt-3 max-w-lg text-md text-pretty text-foreground/80 sm:mt-5 sm:text-lg lg:mt-8 short:mt-6">
            Design Engineer. I make things for the web and write about the details that make software
            feel good to use.
          </p>
        </div>
        <ul className="hidden shrink-0 items-center gap-2 lg:flex">
          {SOCIAL_LINKS.map((link) => (
            <li key={link.href}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    className="press grid size-11 place-items-center rounded-full border border-border bg-card hover:border-input hover:bg-secondary active:bg-secondary"
                  >
                    <BrandIcon brand={link.brand} colored={link.brand !== "GitHub"} className="size-4" />
                  </a>
                </TooltipTrigger>
                <TooltipContent sideOffset={6}>{link.label}</TooltipContent>
              </Tooltip>
            </li>
          ))}
        </ul>
      </div>

      <Sections className="space-y-10 phone-short:space-y-8 phone-tiny:space-y-5 sm:space-y-8 lg:grid lg:grid-cols-[1.3fr_1fr_1fr] lg:gap-16 lg:space-y-0">
        <Section title="Projects" href="/projects" compact>
          {/* Shorter phones show only the latest project, so every section keeps room to breathe. */}
          <div className="phone-short:[&_li:nth-child(n+2)]:hidden">
            <ProjectList projects={PROJECTS.slice(0, PROJECTS_SHOWN)} compact />
          </div>
        </Section>

        <Section title="Writing" href="/writing" compact>
          {posts.length > 0 ? (
            <Rows className="divide-y-0 border-y-0 sm:divide-y sm:border-y lg:divide-y-0 lg:border-y-0">
              {posts.slice(0, POSTS_SHOWN).map((post) => (
                <Row
                  key={post.id}
                  href={`/writing/${post.slug}`}
                  title={post.title}
                  description={post.excerpt}
                  meta={<time dateTime={post.created_at}>{formatDate(post.created_at)}</time>}
                  compact
                />
              ))}
            </Rows>
          ) : (
            <Note>New writing is on the way.</Note>
          )}
        </Section>

        <Section title="Lately" compact>
          {/* Everything shows at once: no sideways scroll, nothing cut short. */}
          <ul className="grid grid-cols-2 gap-4 sm:gap-6 sm:pt-2 lg:grid-cols-1 lg:gap-7 lg:pt-3.5">
            <li>
              <LatelyTile
                href="/music"
                label={lastPlayed ? "Last played" : "Listening"}
                brand="AppleMusic"
                title={lastPlayed?.name ?? album?.title ?? "Apple Music"}
                art={lastPlayed?.artworkUrl ?? album?.cover}
              />
            </li>
            <li>
              <LatelyTile
                href="/books"
                label="Reading"
                title={book?.title ?? "The bookshelf"}
                art={book?.cover}
                portrait
              />
            </li>
          </ul>
        </Section>
      </Sections>
    </PageWrapper>
  )
}
