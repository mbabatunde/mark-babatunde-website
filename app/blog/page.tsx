import { PageWrapper } from "@/components/page-wrapper"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { format } from "date-fns"
import type { Metadata } from "next"
import type { Post } from "@/lib/types"

export const metadata: Metadata = {
  title: "Blog",
  description: "Thoughts, ideas, and learnings about design and development.",
}

async function getPosts(): Promise<Post[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("posts")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false })
  return data || []
}

export default async function BlogPage() {
  const posts = await getPosts()

  return (
    <PageWrapper>
      <header className="mb-8">
        <h1 className="mb-2 text-2xl font-semibold tracking-tight text-foreground">
          Blog
        </h1>
        <p className="text-muted-foreground">
          Thoughts, ideas, and learnings about design and development.
        </p>
      </header>

      {posts.length > 0 ? (
        <ul className="space-y-6">
          {posts.map((post) => (
            <li key={post.id}>
              <Link
                href={`/blog/${post.slug}`}
                className="group block rounded-lg py-2 transition-colors"
              >
                <div className="mb-1 flex items-baseline justify-between gap-4">
                  <h2 className="text-lg font-medium text-foreground group-hover:text-foreground/80">
                    {post.title}
                  </h2>
                  <time className="shrink-0 text-sm text-muted-foreground">
                    {format(new Date(post.created_at), "MMM d, yyyy")}
                  </time>
                </div>
                {post.excerpt && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {post.excerpt}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="mb-2 text-lg font-medium text-foreground">No posts yet</p>
          <p className="text-sm text-muted-foreground">
            Check back soon for new content.
          </p>
        </div>
      )}
    </PageWrapper>
  )
}
