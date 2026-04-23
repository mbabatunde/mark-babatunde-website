import { PageWrapper } from "@/components/page-wrapper"
import { SectionHeader } from "@/components/section-header"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import type { Post, Book, Album, Photo } from "@/lib/types"

async function getRecentPosts(): Promise<Post[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("posts")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(3)
  return data || []
}

async function getRecentBooks(): Promise<Book[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("books")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(3)
  return data || []
}

async function getRecentAlbums(): Promise<Album[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("albums")
    .select("*")
    .order("listened_at", { ascending: false })
    .limit(4)
  return data || []
}

async function getRecentPhotos(): Promise<Photo[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("photos")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(4)
  return data || []
}

export default async function HomePage() {
  const [posts, books, albums, photos] = await Promise.all([
    getRecentPosts(),
    getRecentBooks(),
    getRecentAlbums(),
    getRecentPhotos(),
  ])

  return (
    <PageWrapper>
      {/* Hero Section */}
      <section className="mb-16">
        <h1 className="mb-3 text-2xl font-semibold tracking-tight text-foreground">
          Mark Babatunde
        </h1>
        <p className="mb-4 text-base text-muted-foreground">
          Frontend Engineer
        </p>
        <p className="max-w-lg text-base leading-relaxed text-foreground/80">
          Developer and Designer who loves exploring designs and music. 
          Building thoughtful interfaces and digital experiences.
        </p>
      </section>

      {/* Recent Posts */}
      <section className="mb-12">
        <SectionHeader title="Writing" href="/blog" />
        {posts.length > 0 ? (
          <ul className="space-y-3">
            {posts.map((post) => (
              <li key={post.id}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex items-baseline justify-between gap-4 rounded-lg py-2 transition-colors hover:bg-muted/50"
                >
                  <span className="text-foreground group-hover:text-foreground/80">
                    {post.title}
                  </span>
                  <span className="shrink-0 text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No posts yet.</p>
        )}
      </section>

      {/* Recent Photos */}
      <section className="mb-12">
        <SectionHeader title="Photos" href="/photos" />
        {photos.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {photos.map((photo) => (
              <Link
                key={photo.id}
                href="/photos"
                className="group aspect-square overflow-hidden rounded-lg bg-muted"
              >
                <img
                  src={photo.url}
                  alt={photo.caption || "Photo"}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="aspect-square rounded-lg bg-muted"
              />
            ))}
          </div>
        )}
      </section>

      {/* Recent Books */}
      <section className="mb-12">
        <SectionHeader title="Reading" href="/books" />
        {books.length > 0 ? (
          <ul className="space-y-2">
            {books.map((book) => (
              <li
                key={book.id}
                className="flex items-center gap-3 rounded-lg py-1.5"
              >
                {book.cover_url ? (
                  <img
                    src={book.cover_url}
                    alt={book.title}
                    className="h-12 w-8 rounded object-cover"
                  />
                ) : (
                  <div className="h-12 w-8 rounded bg-muted" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {book.title}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {book.author}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {book.status === "reading" ? "Reading" : book.status === "completed" ? "Finished" : "Want to read"}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No books added yet.</p>
        )}
      </section>

      {/* Recent Music */}
      <section className="mb-12">
        <SectionHeader title="Listening" href="/music" />
        {albums.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {albums.map((album) => (
              <a
                key={album.id}
                href={album.apple_music_url || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="group"
              >
                <div className="mb-2 aspect-square overflow-hidden rounded-lg bg-muted">
                  {album.cover_url ? (
                    <img
                      src={album.cover_url}
                      alt={album.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                      <span className="text-2xl">♪</span>
                    </div>
                  )}
                </div>
                <p className="truncate text-sm font-medium text-foreground">
                  {album.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {album.artist}
                </p>
              </a>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i}>
                <div className="mb-2 aspect-square rounded-lg bg-muted" />
                <div className="mb-1 h-4 w-3/4 rounded bg-muted" />
                <div className="h-3 w-1/2 rounded bg-muted" />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Activity Link */}
      <section>
        <SectionHeader title="Activity" href="/activity" description="Running and workouts from Strava" />
      </section>
    </PageWrapper>
  )
}
