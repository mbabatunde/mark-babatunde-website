import Link from "next/link"
import { formatDate } from "@/lib/dates"
import { getLastPlayedSong } from "@/lib/apple-music"
import { BrandIcon, type Brand } from "@/components/brand-icons"
import { SOCIAL_LINKS } from "@/lib/social"
import { getAllPosts } from "@/lib/all-posts"
import { PageWrapper } from "@/components/page-wrapper"
import { ProjectGrid } from "@/components/project-grid"
import { Note, Row, Rows, Section, Sections } from "@/components/section"
import { createPublicClient } from "@/lib/supabase/public"
import { projects } from "@/lib/projects"
import type { Album, Book } from "@/lib/types"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

const POSTS_SHOWN = 4
const PROJECTS_SHOWN = 4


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

function Tile({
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
    <Link href={href} className="lift group flex h-full flex-col rounded-xl border border-border bg-card p-6">
      <span className="flex min-h-7 items-center justify-between gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          {brand && <BrandIcon brand={brand} colored className="size-3.5" />}
          {label}
        </span>
        {art && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={art} alt="" width={28} height={28} loading="lazy" className="logo media-frame size-7 rounded-md object-cover" />
        )}
      </span>
      <span className="mt-8 line-clamp-2 font-medium">
        <span className="row-link">{title}</span>
      </span>
      <span className="mt-1 truncate text-sm text-muted-foreground">{detail}</span>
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
    <PageWrapper>
      <div className="flex flex-col items-center pt-20 pb-24 text-center sm:pt-32 sm:pb-32">
        <h1 className="text-display font-semibold">Mark Babatunde</h1>
        <p className="mt-6 max-w-md text-lg text-foreground/80">
          Builder and crafter in Atlanta. I make things for the web and write about the details that
          make software feel good to use.
        </p>
        <ul className="mt-8 flex flex-wrap justify-center gap-2 text-sm">
          {SOCIAL_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="press inline-flex min-h-9 items-center gap-2 rounded-full border pointer-coarse:min-h-11 border-border bg-card px-4 py-1.5 hover:border-input hover:bg-secondary/60 active:bg-secondary"
              >
                <BrandIcon brand={link.brand} colored={link.brand !== "GitHub"} className="size-3.5" />
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <Sections>
        <Section title="Projects" href="/projects">
          <ProjectGrid projects={projects.slice(0, PROJECTS_SHOWN)} />
        </Section>

        <Section title="Writing" href="/blog">
          {posts.length > 0 ? (
            <Rows>
              {posts.slice(0, POSTS_SHOWN).map((post) => (
                <Row
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  title={post.title}
                  description={post.excerpt}
                  meta={<time dateTime={post.created_at}>{formatDate(post.created_at)}</time>}
                />
              ))}
            </Rows>
          ) : (
            <Note>New writing is on the way.</Note>
          )}
        </Section>

        <Section title="Lately">
          <ul className="grid gap-4 sm:grid-cols-3">
            <li>
              <Tile
                href="/music"
                label={lastPlayed ? "Last played" : "Listening"}
                brand="AppleMusic"
                title={lastPlayed?.name ?? album?.title ?? "Apple Music"}
                detail={lastPlayed?.artistName ?? album?.artist ?? "What's on rotation"}
                art={lastPlayed?.artworkUrl ?? album?.cover_url}
              />
            </li>
            <li>
              <Tile
                href="/books"
                label="Reading"
                title={book?.title ?? "The bookshelf"}
                detail={book?.author ?? "What I've been reading"}
                art={book?.cover_url}
              />
            </li>
            <li>
              <Tile href="/photos" label="Photos" title="Through the lens" detail="A collection of moments" />
            </li>
          </ul>
        </Section>
      </Sections>
    </PageWrapper>
  )
}
