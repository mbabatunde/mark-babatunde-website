import { format } from "date-fns"
import { APPLE_MUSIC_PROFILE_URL, getLastPlayedSong } from "@/lib/apple-music"
import { getAllPosts } from "@/lib/all-posts"
import { PageWrapper } from "@/components/page-wrapper"
import { Note, Row, Rows, Section, Sections } from "@/components/section"
import { createPublicClient } from "@/lib/supabase/public"
import { projects } from "@/lib/projects"
import type { Album, Book } from "@/lib/types"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

const POSTS_SHOWN = 5

const ELSEWHERE = [
  { label: "GitHub", handle: "mbabatunde", href: "https://github.com/mbabatunde" },
  { label: "LinkedIn", handle: "markbabatunde", href: "https://linkedin.com/in/markbabatunde" },
  { label: "Apple Music", handle: "realbabs", href: APPLE_MUSIC_PROFILE_URL },
]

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

export default async function HomePage() {
  const [posts, { book, album }, lastPlayed] = await Promise.all([
    getAllPosts(),
    getLatest(),
    getLastPlayedSong(),
  ])

  return (
    <PageWrapper>
      <Sections>
        <Section>
          <Note>
            <span className="text-foreground">Builder and crafter in Atlanta.</span> I make things for
            the web and write about the details that make software feel good to use. Away from the
            screen I take photos, run, and keep a log of what I read and listen to.
          </Note>
        </Section>

        <Section title="Projects" href="/projects">
          <Rows>
            {projects.map((project) => (
              <Row
                key={project.url}
                href={project.url}
                title={project.name}
                description={project.summary}
                meta={project.kind}
              />
            ))}
          </Rows>
        </Section>

        <Section title="Writing" href="/blog">
          {posts.length > 0 ? (
            <Rows>
              {posts.slice(0, POSTS_SHOWN).map((post) => (
                <Row
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  title={post.title}
                  meta={<time dateTime={post.created_at}>{format(new Date(post.created_at), "MMM yyyy")}</time>}
                />
              ))}
              {posts.length > POSTS_SHOWN && (
                <Row nested href="/blog" title="All writing" meta={posts.length} />
              )}
            </Rows>
          ) : (
            <Note>New writing is on the way.</Note>
          )}
        </Section>

        <Section title="Lately">
          <Rows>
            <Row
              href="/music"
              title="Listening"
              description={
                lastPlayed
                  ? `${lastPlayed.name} by ${lastPlayed.artistName}`
                  : album
                    ? `${album.title} by ${album.artist}`
                    : "what's on rotation"
              }
              meta={lastPlayed ? "Now" : "Music"}
            />
            {lastPlayed && album && (
              <Row nested href={`/music/${album.id}`} title={album.title} description={album.artist} meta="Album" />
            )}
            <Row
              href="/books"
              title="Reading"
              description={book ? `${book.title} by ${book.author}` : "what's on the shelf"}
              meta="Books"
            />
            <Row href="/photos" title="Photos" description="moments through the lens" meta="Gallery" />
          </Rows>
        </Section>

        <Section title="Elsewhere">
          <Rows>
            {ELSEWHERE.map((link) => (
              <Row key={link.href} href={link.href} title={link.label} meta={`@${link.handle}`} />
            ))}
          </Rows>
        </Section>
      </Sections>
    </PageWrapper>
  )
}
