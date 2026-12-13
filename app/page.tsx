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
import { createPublicClient } from "@/lib/supabase/public"
import { PROJECTS } from "@/lib/projects"
import type { Album, Book } from "@/lib/types"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

const POSTS_SHOWN = 2
const PROJECTS_SHOWN = 2


async function getLatest() {
  const supabase = createPublicClient()
  const [books, albums] = await Promise.all([
    supabase.from("books").select("*").eq("status", "reading").order("created_at", { ascending: false }).limit(1),
    supabase.from("albums").select("*").order("listened_at", { ascending: false }).limit(1),
  ])
  if (books.error) console.error("Could not load the current book:", books.error.message)
  if (albums.error) console.error("Could not load the latest album:", albums.error.message)
  return {
    book: (books.data?.[0] as Book | undefined) ?? null,
    album: (albums.data?.[0] as Album | undefined) ?? null,
  }
}

function LatelyTile({
  href,
  label,
  title,
  detail,
  art,
  brand,
}: {
  href: string
  label: string
  title: string
  detail: string
  art?: string | null
  brand?: Brand
}) {
  return (
    // Phones: the picture sits beside the text. Tablets: label, picture, then
    // text, stacked as a card. Desktop: a slim row again, to fit one screen.
    <Link
      href={href}
      className="lift tile-flat group flex h-full items-start gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-col sm:gap-0 sm:p-5 lg:flex-row lg:items-center lg:gap-4 lg:p-0"
    >
      {art ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={art}
          alt=""
          width={56}
          height={56}
          loading="lazy"
          className="media-frame size-14 shrink-0 rounded-lg object-cover sm:order-2 sm:mt-6 lg:order-none lg:mt-0 lg:size-8 lg:rounded-sm"
        />
      ) : (
        <span
          aria-hidden="true"
          className="grid size-14 shrink-0 place-items-center rounded-lg bg-secondary sm:order-2 sm:mt-6 lg:order-none lg:mt-0 lg:size-8 lg:rounded-sm"
        >
          {brand ? <BrandIcon brand={brand} colored className="size-6" /> : <ImageIcon className="size-5 text-muted-foreground" strokeWidth={1.5} />}
        </span>
      )}
      <span className="min-w-0 flex-1 sm:contents lg:block">
        <span className="flex w-full items-center justify-between gap-3 sm:order-1">
          <span className="inline-flex items-center gap-1.5 font-mono text-2xs tracking-wide text-muted-foreground uppercase">
            {brand && <BrandIcon brand={brand} colored className="size-3" />}
            {label}
          </span>
          <ArrowUpRight className="nudge-xy size-3.5 text-muted-foreground group-hover:text-foreground" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <span className="mt-1.5 block font-medium text-pretty sm:order-3 sm:mt-4 lg:mt-1 lg:truncate">{title}</span>
        <span className="mt-0.5 block text-sm text-pretty text-muted-foreground sm:order-4 lg:hidden">{detail}</span>
      </span>
    </Link>
  )
}

export default async function HomePage() {
  const [posts, { book, album }, lastPlayed] = await Promise.all([
    getAllPosts(),
    getLatest(),
    getLastPlayedSong(),
  ])

  return (
    <PageWrapper snug>
      {/* On desktop the whole page fits one screen: a shorter intro with the
          links beside it, then Projects, Writing and Lately in three columns. */}
      <div className="pt-12 pb-20 sm:pt-24 sm:pb-28 lg:flex lg:items-end lg:justify-between lg:gap-10 lg:pt-6 lg:pb-24 short:pt-0 short:pb-16">
        <div>
          <p className="font-mono text-xs text-muted-foreground">Atlanta, GA · Building for the web</p>
          <WavingName name="Mark Babatunde" />
          <p className="mt-5 max-w-lg text-lg text-pretty text-foreground/80 lg:mt-8 short:mt-6">
            Design Engineer. I make things for the web and write about the details that make software
            feel good to use.
          </p>
        </div>
        <ul className="mt-8 flex shrink-0 items-center gap-2 lg:mt-0">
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

      <Sections className="lg:grid lg:grid-cols-[1.3fr_1fr_1fr] lg:gap-16 lg:space-y-0">
        <Section title="Projects" href="/projects" compact>
          <ProjectList projects={PROJECTS.slice(0, PROJECTS_SHOWN)} compact />
        </Section>

        <Section title="Writing" href="/writing" compact>
          {posts.length > 0 ? (
            <Rows className="lg:divide-y-0 lg:border-y-0">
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
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 lg:gap-7 lg:pt-3.5">
            <li>
              <LatelyTile
                href="/music"
                label={lastPlayed ? "Last played" : "Listening"}
                brand="AppleMusic"
                title={lastPlayed?.name ?? album?.title ?? "Apple Music"}
                detail={lastPlayed?.artistName ?? album?.artist ?? "What’s on rotation"}
                art={lastPlayed?.artworkUrl ?? album?.cover_url}
              />
            </li>
            <li>
              <LatelyTile
                href="/books"
                label="Reading"
                title={book?.title ?? "The bookshelf"}
                detail={book?.author ?? "What I’ve been reading"}
                art={book?.cover_url}
              />
            </li>
          </ul>
        </Section>
      </Sections>
    </PageWrapper>
  )
}
