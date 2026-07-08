import { PageWrapper } from "@/components/page-wrapper"
import { createClient } from "@/lib/supabase/server"
import { getMarkdownPosts } from "@/lib/posts"
import Link from "next/link"
import { format } from "date-fns"
import type { Post, Book, Album, Photo } from "@/lib/types"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ArrowRight, BookOpen, Music, Camera, Pencil, Github, Linkedin, ClipboardList } from "lucide-react"

interface CombinedPost {
  id: string
  slug: string
  title: string
  excerpt: string | null
  created_at: string
}

async function getRecentPosts(): Promise<CombinedPost[]> {
  // Get posts from database
  const supabase = await createClient()
  const { data: dbPosts } = await supabase
    .from("posts")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false })
  
  // Get posts from markdown files
  const mdPosts = getMarkdownPosts()
  
  // Combine and deduplicate (prefer markdown over database for same slug)
  const mdSlugs = new Set(mdPosts.map((p) => p.slug))
  
  const combinedPosts: CombinedPost[] = [
    ...mdPosts.map((p) => ({
      id: `md-${p.slug}`,
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt || null,
      created_at: p.date,
    })),
    ...(dbPosts || [])
      .filter((p: Post) => !mdSlugs.has(p.slug))
      .map((p: Post) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        created_at: p.created_at,
      })),
  ]
  
  // Sort by date descending and limit to 3
  return combinedPosts
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 3)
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
    .limit(6)
  return data || []
}

async function getRecentPhotos(): Promise<Photo[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("photos")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(6)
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
        <div className="mb-6 flex items-center gap-4">
          <img
            src="/avatar.jpeg"
            alt="Mark Babatunde"
            className="size-16 rounded-2xl object-cover ring-2 ring-primary/20 shadow-lg"
          />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Mark Babatunde
            </h1>
            <p className="text-muted-foreground">SWE/Photographer</p>
          </div>
        </div>
        <p className="max-w-lg text-xl leading-relaxed text-foreground/80">
          Software Engineer who loves exploring the interaction between design and development.
        </p>
        <p className="mt-4 text-sm text-foreground/70">Full-time SWE. Part-time runner. Part-time photographer.</p>
        <p className="mt-4 text-sm text-foreground/70">Based in Atlanta.</p>
        <div className="mt-5 flex items-center gap-4">
          <a
            href="https://github.com/mbabatunde"
            target="_blank"
            rel="noopener noreferrer"
            className="flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="GitHub"
          >
            <Github className="size-6" />
          </a>
          <a
            href="https://linkedin.com/in/markbabatunde"
            target="_blank"
            rel="noopener noreferrer"
            className="flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="LinkedIn"
          >
            <Linkedin className="size-6" strokeWidth={1.5} />
          </a>
        </div>
      </section>

      <Separator className="mb-12" />

      {/* Writing Section */}
      <section className="mb-12">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
              <Pencil className="size-4 text-primary" />
            </div>
            <h2 className="text-lg font-semibold">Writing</h2>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/blog" className="gap-1">
              View all <ArrowRight className="size-3" />
            </Link>
          </Button>
        </div>
        {posts.length > 0 ? (
          <div className="space-y-3">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group block"
              >
                <Card className="border-0 bg-card/50 py-4 shadow-none transition-all hover:bg-card hover:shadow-sm">
                  <CardContent className="flex items-center justify-between gap-4 px-4">
                    <div className="min-w-0">
                      <h3 className="truncate font-medium text-foreground group-hover:text-primary transition-colors">
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p className="mt-1 truncate text-sm text-muted-foreground">
                          {post.excerpt}
                        </p>
                      )}
                    </div>
                    <time className="shrink-0 text-xs text-muted-foreground">
                      {format(new Date(post.created_at), "MMMM d, yyyy")}
                    </time>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card className="border-dashed bg-transparent">
            <CardContent className="flex flex-col items-center justify-center py-8 text-center">
              <Pencil className="mb-2 size-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">No posts yet. Check back soon!</p>
            </CardContent>
          </Card>
        )}
      </section>

      {/* Photos Section */}
      <section className="mb-12">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
              <Camera className="size-4 text-primary" />
            </div>
            <h2 className="text-lg font-semibold">Photos</h2>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/photos" className="gap-1">
              View all <ArrowRight className="size-3" />
            </Link>
          </Button>
        </div>
        {photos.length > 0 ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {photos.map((photo) => (
              <Link
                key={photo.id}
                href="/photos"
                className="group aspect-square overflow-hidden rounded-xl bg-muted"
              >
                <img
                  src={photo.url}
                  alt={photo.caption || "Photo"}
                  className="size-full object-cover transition-all duration-300 group-hover:scale-105 group-hover:brightness-110"
                />
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="aspect-square rounded-xl bg-gradient-to-br from-muted to-muted/50"
              />
            ))}
          </div>
        )}
      </section>

      {/* Books Section */}
      <section className="mb-12">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
              <BookOpen className="size-4 text-primary" />
            </div>
            <h2 className="text-lg font-semibold">Reading</h2>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/books" className="gap-1">
              View all <ArrowRight className="size-3" />
            </Link>
          </Button>
        </div>
        {books.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-3">
            {books.map((book) => (
              <Card key={book.id} className="group overflow-hidden border-0 bg-card/50 py-0 shadow-none transition-all hover:bg-card hover:shadow-sm">
                <CardContent className="flex gap-3 p-3">
                  {book.cover_url ? (
                    <img
                      src={book.cover_url}
                      alt={book.title}
                      className="size-16 shrink-0 rounded-lg object-cover shadow-sm"
                    />
                  ) : (
                    <div className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
                      <BookOpen className="size-6 text-primary/50" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-medium">{book.title}</h3>
                    <p className="truncate text-xs text-muted-foreground">{book.author}</p>
                    {book.status === "dropped" ? (
                      <Badge className="mt-2 border-red-200 bg-red-100 text-[10px] text-red-700 hover:bg-red-100 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300">
                        Dropped
                      </Badge>
                    ) : (
                      <Badge 
                        variant={book.status === "reading" ? "default" : "secondary"} 
                        className="mt-2 text-[10px]"
                      >
                        {book.status === "reading" ? "Reading" : book.status === "completed" ? "Finished" : "Want to read"}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed bg-transparent">
            <CardContent className="flex flex-col items-center justify-center py-8 text-center">
              <BookOpen className="mb-2 size-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">No books added yet.</p>
            </CardContent>
          </Card>
        )}
      </section>

      {/* Music Section */}
      <section className="mb-12">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
              <Music className="size-4 text-primary" />
            </div>
            <h2 className="text-lg font-semibold">Listening</h2>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/music" className="gap-1">
              View all <ArrowRight className="size-3" />
            </Link>
          </Button>
        </div>
        {albums.length > 0 ? (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {albums.map((album) => (
              <Link
                key={album.id}
                href={`/music/${album.id}`}
                className="group"
              >
                <div className="aspect-square overflow-hidden rounded-xl bg-muted shadow-sm transition-all group-hover:shadow-md">
                  {album.cover_url ? (
                    <img
                      src={album.cover_url}
                      alt={album.title}
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                      <Music className="size-8 text-primary/50" />
                    </div>
                  )}
                </div>
                <p className="mt-2 truncate text-xs font-medium">{album.title}</p>
                <p className="truncate text-[10px] text-muted-foreground">{album.artist}</p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i}>
                <div className="aspect-square rounded-xl bg-gradient-to-br from-muted to-muted/50" />
                <div className="mt-2 h-3 w-3/4 rounded bg-muted" />
                <div className="mt-1 h-2 w-1/2 rounded bg-muted" />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Projects Section */}
      <section>
        <div className="mb-6 flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
            <ClipboardList className="size-4 text-primary" />
          </div>
          <h2 className="text-lg font-semibold">Projects</h2>
        </div>
        <div className="flex flex-col gap-4">
          <a 
            href="https://nbaswaps.com/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="group block"
          >
            <Card className="border-0 bg-gradient-to-r from-primary/5 to-primary/10 py-6 shadow-none transition-all hover:from-primary/10 hover:to-primary/15 hover:shadow-sm">
              <CardContent className="flex items-center justify-between px-6">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-orange-100 dark:bg-orange-900/30">
                    <span className="text-xl">🏀</span>
                  </div>
                  <div>
                    <h3 className="font-semibold">NBA Swaps</h3>
                    <p className="text-sm text-muted-foreground">Explore and compare NBA trades</p>
                  </div>
                </div>
                <ArrowRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </CardContent>
            </Card>
          </a>
          <a 
            href="https://larryjunemotivation.com/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="group block"
          >
            <Card className="border-0 bg-gradient-to-r from-primary/5 to-primary/10 py-6 shadow-none transition-all hover:from-primary/10 hover:to-primary/15 hover:shadow-sm">
              <CardContent className="flex items-center justify-between px-6">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-orange-100 dark:bg-orange-900/30">
                    <span className="text-xl">🍊</span>
                  </div>
                  <div>
                    <h3 className="font-semibold">Larry June Motivation</h3>
                    <p className="text-sm text-muted-foreground">Motivational quotes from Larry June</p>
                  </div>
                </div>
                <ArrowRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </CardContent>
            </Card>
          </a>
        </div>
      </section>
    </PageWrapper>
  )
}
