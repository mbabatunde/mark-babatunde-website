import Link from "next/link"
import { PageWrapper } from "@/components/page-wrapper"
import { createPublicClient } from "@/lib/supabase/public"
import { getMarkdownPostBySlug } from "@/lib/posts"
import { notFound } from "next/navigation"
import { format } from "date-fns"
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
      <article>
        <header className="pt-16 pb-14 text-center sm:pt-24 sm:pb-16">
          <time dateTime={post.created_at} className="tabular text-sm text-muted-foreground">
            {format(new Date(post.created_at), "MMMM d, yyyy")}
          </time>
          <h1 className="text-title mt-4 font-semibold">{post.title}</h1>
          {post.excerpt && <p className="mx-auto mt-5 max-w-md text-muted-foreground">{post.excerpt}</p>}
        </header>
        <div className="measure mx-auto">
          <MarkdownContent content={post.content} />
          <p className="mt-16 border-t border-border pt-6 text-sm">
            <Link href="/blog" className="text-link text-muted-foreground">
              ← All writing
            </Link>
          </p>
        </div>
      </article>
    </PageWrapper>
  )
}
