import Link from "next/link"
import { format } from "date-fns"
import { AnimatedIcon, HoverGroup } from "@/components/animated-icon"
import { Equalizer } from "@/components/equalizer"
import { APPLE_MUSIC_PROFILE_URL, getLastPlayedSong } from "@/lib/apple-music"
import { PageWrapper } from "@/components/page-wrapper"
import { ProjectList } from "@/components/project-list"
import { Reveal } from "@/components/reveal"
import { HomeHero } from "@/components/home-hero"
import { createPublicClient } from "@/lib/supabase/public"
import { getMarkdownPosts } from "@/lib/posts"
import { projects } from "@/lib/projects"
import type { Album, Book, Post } from "@/lib/types"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

const LINKS = [
  { href: "https://github.com/mbabatunde", label: "GitHub", icon: "github" },
  { href: "https://linkedin.com/in/markbabatunde", label: "LinkedIn", icon: "linkedin" },
  { href: APPLE_MUSIC_PROFILE_URL, label: "Apple Music", icon: "disc-3" },
] as const

interface RecentPost {
  id: string
  slug: string
  title: string
  excerpt: string | null
  created_at: string
}

async function getHomeContent() {
  const supabase = createPublicClient()
  const [dbPostsResult, booksResult, albumsResult] = await Promise.all([
    supabase
      .from("posts")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false }),
    supabase
      .from("books")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1),
    supabase
      .from("albums")
      .select("*")
      .order("listened_at", { ascending: false })
      .limit(1),
  ])

  for (const [source, error] of [
    ["posts", dbPostsResult.error],
    ["books", booksResult.error],
    ["albums", albumsResult.error],
  ] as const) {
    if (error) {
      console.error(`Could not load recent ${source}:`, error.message)
    }
  }

  const mdPosts = getMarkdownPosts()
  const mdSlugs = new Set(mdPosts.map((post) => post.slug))
  const posts: RecentPost[] = [
    ...mdPosts.map((post) => ({
      id: `md-${post.slug}`,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt || null,
      created_at: post.date,
    })),
    ...((dbPostsResult.data || []) as Post[])
      .filter((post) => !mdSlugs.has(post.slug))
      .map((post) => ({
        id: post.id,
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        created_at: post.created_at,
      })),
  ]

  return {
    posts: posts
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .slice(0, 5),
    book: (booksResult.data?.[0] as Book | undefined) ?? null,
    album: (albumsResult.data?.[0] as Album | undefined) ?? null,
  }
}

export default async function HomePage() {
  const [{ posts, book, album }, lastPlayed] = await Promise.all([
    getHomeContent(),
    getLastPlayedSong(),
  ])

  return (
    <PageWrapper
      hero={
        <HomeHero>
          <p className="text-sm text-white/75">Builder &amp; crafter · Atlanta, GA</p>
          <h1 className="mt-3 text-5xl font-semibold tracking-[-0.04em] text-balance sm:text-7xl">
            Mark Babatunde
          </h1>
          <p className="mt-5 max-w-md text-[0.9375rem] leading-7 text-pretty text-white/80">
            I build for the web and write about the details that make software
            feel good to use. Outside of work, I take photos, run, and keep
            track of what I read and listen to.
          </p>
          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {LINKS.map(({ href, label, icon }) => (
              <HoverGroup
                key={href}
                href={href}
                external
                className="inline-flex items-center gap-1.5 text-white/80 transition-colors hover:text-white"
              >
                <AnimatedIcon name={icon} size={15} />
                {label}
              </HoverGroup>
            ))}
          </div>
        </HomeHero>
      }
    >
      <Reveal className="space-y-14 sm:space-y-16">
        <section aria-labelledby="writing-heading">
          <div className="section-heading">
            <h2 id="writing-heading">Writing</h2>
            <HoverGroup href="/blog" className="subtle-link">
              All posts
              <AnimatedIcon name="arrow-right" size={15} />
            </HoverGroup>
          </div>
          {posts.length > 0 ? (
            <div className="divide-y divide-border">
              {posts.map((post) => (
                <article key={post.id} className="py-5 first:pt-1">
                  <HoverGroup href={`/blog/${post.slug}`} className="post-link">
                    <time
                      dateTime={post.created_at}
                      className="post-date"
                    >
                      {format(new Date(post.created_at), "MMM d, yyyy")}
                    </time>
                    <div className="min-w-0">
                      <h3 className="text-[0.9375rem] font-medium">
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">
                          {post.excerpt}
                        </p>
                      )}
                    </div>
                    <AnimatedIcon name="arrow-right" size={16} className="post-arrow" />
                  </HoverGroup>
                </article>
              ))}
            </div>
          ) : (
            <p className="py-5 text-sm text-muted-foreground">
              New writing is on the way.
            </p>
          )}
        </section>

        <section aria-labelledby="projects-heading">
          <div className="section-heading">
            <h2 id="projects-heading">Projects</h2>
            <HoverGroup href="/projects" className="subtle-link">
              All projects
              <AnimatedIcon name="arrow-right" size={15} />
            </HoverGroup>
          </div>
          <ProjectList projects={projects} />
        </section>

        <section aria-labelledby="recent-heading" className="text-[0.9375rem]">
          <div className="section-heading">
            <h2 id="recent-heading">Lately</h2>
          </div>
          <div className="divide-y divide-border">
            {book && (
              <HoverGroup className="py-4 first:pt-1">
                <span className="media-label">
                  <AnimatedIcon name="book-text" size={14} className="media-icon" />
                  Reading
                </span>
                <span className="text-foreground">{book.title}</span>
                <span className="text-muted-foreground"> by {book.author}</span>
              </HoverGroup>
            )}
            {lastPlayed && (
              <HoverGroup className="flex items-center py-4 first:pt-1">
                <span className="media-label shrink-0">
                  <AnimatedIcon name="disc-3" size={14} className="media-icon" />
                  Last played
                </span>
                {lastPlayed.artworkUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    loading="lazy"
                    decoding="async"
                    src={lastPlayed.artworkUrl}
                    alt=""
                    width={24}
                    height={24}
                    className="media-frame mr-2.5 size-6 shrink-0 rounded-[4px]"
                  />
                )}
                <span className="min-w-0 truncate">
                  {lastPlayed.url ? (
                    <a
                      href={lastPlayed.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground hover:underline"
                    >
                      {lastPlayed.name}
                    </a>
                  ) : (
                    <span className="text-foreground">{lastPlayed.name}</span>
                  )}
                  <span className="text-muted-foreground">
                    {" "}by {lastPlayed.artistName}
                  </span>
                </span>
                <Equalizer className="ml-2.5 shrink-0 text-muted-foreground" />
              </HoverGroup>
            )}
            {album && (
              <HoverGroup className="py-4">
                <span className="media-label">
                  <AnimatedIcon name="disc-3" size={14} className="media-icon" />
                  Listening
                </span>
                <span className="text-foreground">{album.title}</span>
                <span className="text-muted-foreground"> by {album.artist}</span>
                {!lastPlayed && (
                  <Equalizer className="ml-2.5 text-muted-foreground" />
                )}
              </HoverGroup>
            )}
            <HoverGroup className="py-4 last:pb-1">
              <span className="media-label">
                <AnimatedIcon name="compass" size={14} className="media-icon" />
                Also
              </span>
              <Link href="/photos" className="subtle-link">
                Photographs
              </Link>
              <span aria-hidden="true" className="px-2 text-border">/</span>
              <Link href="/books" className="subtle-link">
                Books
              </Link>
              <span aria-hidden="true" className="px-2 text-border">/</span>
              <Link href="/music" className="subtle-link">
                Music
              </Link>
            </HoverGroup>
          </div>
        </section>

      </Reveal>
    </PageWrapper>
  )
}
