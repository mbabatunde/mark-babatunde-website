import { PageWrapper } from "@/components/page-wrapper"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { format } from "date-fns"
import type { Metadata } from "next"
import type { Post } from "@/lib/types"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Pencil, Calendar } from "lucide-react"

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
      <header className="mb-10">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/5">
            <Pencil className="size-5 text-primary" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Blog</h1>
        </div>
        <p className="max-w-md text-muted-foreground">
          Thoughts, ideas, and learnings about design and development.
        </p>
      </header>

      {posts.length > 0 ? (
        <div className="space-y-4">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group block"
            >
              <Card className="border-0 bg-card/50 py-5 shadow-none transition-all hover:bg-card hover:shadow-sm">
                <CardContent className="px-5">
                  <div className="mb-2 flex items-start justify-between gap-4">
                    <h2 className="text-lg font-medium text-foreground transition-colors group-hover:text-primary">
                      {post.title}
                    </h2>
                    <Badge variant="secondary" className="shrink-0 gap-1.5 text-xs">
                      <Calendar className="size-3" />
                      {format(new Date(post.created_at), "MMM d, yyyy")}
                    </Badge>
                  </div>
                  {post.excerpt && (
                    <p className="text-sm leading-relaxed text-muted-foreground line-clamp-2">
                      {post.excerpt}
                    </p>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card className="border-dashed bg-transparent">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-muted">
              <Pencil className="size-6 text-muted-foreground" />
            </div>
            <p className="mb-1 font-medium">No posts yet</p>
            <p className="text-sm text-muted-foreground">
              Check back soon for new content.
            </p>
          </CardContent>
        </Card>
      )}
    </PageWrapper>
  )
}
