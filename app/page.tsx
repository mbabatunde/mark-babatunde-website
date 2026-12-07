import Link from "next/link"
import { format } from "date-fns"
import { AnimatedIcon, HoverGroup } from "@/components/animated-icon"
import { AnimatedName } from "@/components/animated-name"
import { Badges } from "@/components/badges/badges"
import { Equalizer } from "@/components/equalizer"
import { APPLE_MUSIC_PROFILE_URL, getLastPlayedSong } from "@/lib/apple-music"
import { PageWrapper } from "@/components/page-wrapper"
import { ProjectList } from "@/components/project-list"
import { Reveal } from "@/components/reveal"
import { Waveform } from "@/components/waveform"
import { createPublicClient } from "@/lib/supabase/public"
import { getMarkdownPosts } from "@/lib/posts"
import { projects } from "@/lib/projects"
import type { Album, Book, Post } from "@/lib/types"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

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
    <PageWrapper>
      <Reveal className="space-y-16 sm:space-y-20">
        <section id="about" className="space-y-10">
          <div className="panel overflow-hidden">
            <div className="flex items-center justify-between px-6 pt-3 spec-label">
              <span>Signal · 01</span>
              <span className="tabular-nums">33.75° N &nbsp;84.39° W</span>
            </div>
            {/* A faint graticule, like the screen of a scope. */}
            <div className="bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:2.5rem_100%,100%_1.5rem] bg-center px-4 [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
              <Waveform />
            </div>
            <div className="flex items-center justify-between border-t border-border px-6 py-2.5 spec-label">
              <span>Tap to send a ripple</span>
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="signal-led" data-live />
                Live
              </span>
            </div>
          </div>

          <div className="space-y-5">
            <p className="eyebrow">Builder &amp; Crafter · Atlanta, GA</p>
            <AnimatedName text="Mark Babatunde" />
            <p className="max-w-lg text-[0.95rem] leading-7 text-muted-foreground">
              I build for the web and write about the details that make software
              feel good to use. Outside of work, I take photos, run, and keep
              track of what I read and listen to.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-[0.6875rem] uppercase tracking-[0.1em]">
            <HoverGroup href="https://github.com/mbabatunde" external className="subtle-link">
              <AnimatedIcon name="github" size={14} />
              GitHub
              <AnimatedIcon name="arrow-up-right" size={13} />
            </HoverGroup>
            <HoverGroup href="https://linkedin.com/in/markbabatunde" external className="subtle-link">
              <AnimatedIcon name="linkedin" size={14} />
              LinkedIn
              <AnimatedIcon name="arrow-up-right" size={13} />
            </HoverGroup>
            <HoverGroup href={APPLE_MUSIC_PROFILE_URL} external className="subtle-link">
              <AnimatedIcon name="disc-3" size={14} />
              Apple Music
              <AnimatedIcon name="arrow-up-right" size={13} />
            </HoverGroup>
          </div>
        </section>

        <section aria-labelledby="badges-heading">
          <div className="section-heading">
            <h2 id="badges-heading">Badges</h2>
            <p className="text-muted-foreground">Tap to flip</p>
          </div>
          <Badges />
        </section>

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
                      {format(new Date(post.created_at), "yyyy.MM.dd")}
                    </time>
                    <div className="min-w-0">
                      <h3 className="text-[0.95rem] font-medium tracking-tight">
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

        <section aria-labelledby="recent-heading">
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
                    className="mr-2.5 size-6 shrink-0 rounded-[4px]"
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

        <p className="spec-label">Keep learning, building, and growing</p>
      </Reveal>
    </PageWrapper>
  )
}
