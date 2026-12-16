import { formatDate } from "@/lib/dates"
import { BackLink } from "@/components/back-link"
import { PageWrapper } from "@/components/page-wrapper"
import { createPublicClient } from "@/lib/supabase/public"
import { getMarkdownPostBySlug } from "@/lib/posts"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { SITE_NAME, SITE_URL, pageMetadata } from "@/lib/metadata"
import { JsonLd } from "@/components/json-ld"
import type { Post } from "@/lib/types"
import { MarkdownContent } from "@/components/markdown-content"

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
    return { title: "Post not found" }
  }

  return pageMetadata({
    title: post.title,
    description: post.excerpt || `${post.title}, by ${SITE_NAME}.`,
    path: `/writing/${slug}`,
    openGraph: { type: "article", publishedTime: post.created_at, authors: [SITE_NAME] },
  })
}

export default async function WritingPostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post) {
    notFound()
  }

  return (
    <PageWrapper>
      <JsonLd
        data={{
          "@type": "BlogPosting",
          headline: post.title,
          ...(post.excerpt && { description: post.excerpt }),
          datePublished: post.created_at,
          url: `${SITE_URL}/writing/${slug}`,
          author: { "@type": "Person", name: SITE_NAME, url: SITE_URL },
        }}
      />
      {/* The same index layout as the sections: details on the left, the text on the right. */}
      <article className="grid gap-x-10 pt-10 sm:pt-16 md:grid-cols-[9rem_minmax(0,1fr)]">
        <aside className="mb-8 flex items-center justify-between gap-4 md:sticky md:top-8 md:mb-0 md:flex-col md:items-start md:justify-start md:gap-5 md:self-start">
          <BackLink />
          <time dateTime={post.created_at} className="tabular text-sm text-muted-foreground">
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
