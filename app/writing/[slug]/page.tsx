import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { formatDate } from "@/lib/dates"
import { PageWrapper } from "@/components/page-wrapper"
import { createPublicClient } from "@/lib/supabase/public"
import { getMarkdownPostBySlug } from "@/lib/posts"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import type { Post } from "@/lib/types"
import { MarkdownContent } from "@/components/mdx-content"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

// No paths up front: each one is rendered on its first visit, then cached
// and refreshed like the rest of the site.
export async function generateStaticParams() {
  return []
}

interface Props {
  params: Promise<{ slug: string }>
}

interface CombinedPost {
  title: string
  excerpt?: string | null
  content: string
  created_at: string
}

async function getPost(slug: string): Promise<CombinedPost | null> {
  // First check markdown files
  const mdPost = getMarkdownPostBySlug(slug)
  if (mdPost) {
    return {
      title: mdPost.title,
      excerpt: mdPost.excerpt,
      content: mdPost.content,
      created_at: mdPost.date,
    }
  }
  
  // Fall back to database
  const supabase = createPublicClient()
  const { data } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .single()
  
  if (!data) return null
  
  return {
    title: data.title,
    excerpt: data.excerpt,
    content: data.content,
    created_at: data.created_at,
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  
  if (!post) {
    return { title: "Post Not Found" }
  }

  return {
    title: post.title,
    description: post.excerpt || `Read ${post.title} on Mark Babatunde's blog`,
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post) {
    notFound()
  }

  return (
    <PageWrapper>
      {/* The same index layout as the sections: details on the left, the text on the right. */}
      <article className="grid gap-x-10 pt-10 sm:pt-16 md:grid-cols-[9rem_minmax(0,1fr)]">
        <aside className="mb-8 flex items-center justify-between gap-4 md:sticky md:top-8 md:mb-0 md:flex-col md:items-start md:justify-start md:self-start">
          <Link
            href="/writing"
            className="press -mx-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm text-muted-foreground hover:bg-secondary/60 hover:text-foreground pointer-coarse:min-h-11"
          >
            <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            Writing
          </Link>
          <time dateTime={post.created_at} className="tabular font-mono text-xs text-muted-foreground">
            {formatDate(post.created_at, "long")}
          </time>
        </aside>
        <div className="measure min-w-0">
          <header className="pb-12">
            <h1 className="text-title font-semibold">{post.title}</h1>
            {post.excerpt && <p className="mt-4 text-pretty text-muted-foreground">{post.excerpt}</p>}
          </header>
          <MarkdownContent content={post.content} />
        </div>
      </article>
    </PageWrapper>
  )
}
