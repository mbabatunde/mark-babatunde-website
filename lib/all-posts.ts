import { createPublicClient } from "@/lib/supabase/public"
import { getMarkdownPosts } from "@/lib/posts"
import type { Post } from "@/lib/types"

export interface PostSummary {
  id: string
  slug: string
  title: string
  excerpt: string | null
  created_at: string
}

// Markdown posts and published database posts, newest first. A Markdown
// file wins when both have the same slug.
export async function getAllPosts(): Promise<PostSummary[]> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from("posts")
    .select("id, slug, title, excerpt, created_at")
    .eq("published", true)
    .order("created_at", { ascending: false })

  if (error) console.error("Could not load published posts:", error.message)

  const markdown = getMarkdownPosts()
  const markdownSlugs = new Set(markdown.map((post) => post.slug))

  return [
    ...markdown.map((post) => ({
      id: `md-${post.slug}`,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt || null,
      created_at: post.date,
    })),
    ...((data ?? []) as Pick<Post, keyof PostSummary>[]).filter((post) => !markdownSlugs.has(post.slug)),
  ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
}
