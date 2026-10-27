import Link from "next/link"
import { format } from "date-fns"
import type { Metadata } from "next"
import { PageWrapper } from "@/components/page-wrapper"
import { createClient } from "@/lib/supabase/server"
import { getMarkdownPosts } from "@/lib/posts"
import type { Post } from "@/lib/types"

export const metadata: Metadata = {
  title: "Writing",
  description: "Notes and ideas on software, design, and the web.",
}

interface CombinedPost {
  id: string
  slug: string
  title: string
  excerpt: string | null
  created_at: string
}

async function getPosts(): Promise<CombinedPost[]> {
  const supabase = await createClient()
  const { data: dbPosts, error } = await supabase
    .from("posts")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Could not load published posts:", error.message)
  }

  const markdownPosts = getMarkdownPosts()
  const markdownSlugs = new Set(markdownPosts.map((post) => post.slug))
  const posts: CombinedPost[] = [
    ...markdownPosts.map((post) => ({
      id: `md-${post.slug}`,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt || null,
      created_at: post.date,
    })),
    ...((dbPosts || []) as Post[])
      .filter((post) => !markdownSlugs.has(post.slug))
      .map((post) => ({
        id: post.id,
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        created_at: post.created_at,
      })),
  ]

  return posts.sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )
}

export default async function BlogPage() {
  const posts = await getPosts()

  return (
    <PageWrapper>
      <header className="mb-12">
        <p className="eyebrow mb-3">Notes on software, design & the web</p>
        <h1 className="display-heading text-4xl">Writing</h1>
      </header>

      {posts.length > 0 ? (
        <div className="divide-y divide-border/70">
          {posts.map((post) => (
            <article key={post.id} className="py-6 first:pt-1">
              <Link href={`/blog/${post.slug}`} className="post-link group">
                <time dateTime={post.created_at} className="post-date">
                  {format(new Date(post.created_at), "MMM d, yyyy")}
                </time>
                <div className="min-w-0">
                  <h2 className="text-[1.05rem] font-medium tracking-tight group-hover:underline group-hover:decoration-border group-hover:underline-offset-4">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                      {post.excerpt}
                    </p>
                  )}
                </div>
                <span aria-hidden="true" className="post-arrow">
                  →
                </span>
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          No posts yet. Check back soon.
        </p>
      )}
    </PageWrapper>
  )
}
