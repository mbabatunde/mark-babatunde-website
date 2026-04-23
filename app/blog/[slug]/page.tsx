import { PageWrapper } from "@/components/page-wrapper"
import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { format } from "date-fns"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import type { Metadata } from "next"
import type { Post } from "@/lib/types"
import { MDXContent } from "@/components/mdx-content"

interface Props {
  params: Promise<{ slug: string }>
}

async function getPost(slug: string): Promise<Post | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .single()
  return data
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
        <header className="mb-8">
          <Link
            href="/blog"
            className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" />
            Back to blog
          </Link>
          <h1 className="mb-2 text-2xl font-semibold tracking-tight text-foreground">
            {post.title}
          </h1>
          <time className="text-sm text-muted-foreground">
            {format(new Date(post.created_at), "MMMM d, yyyy")}
          </time>
        </header>

        <div className="prose prose-neutral dark:prose-invert max-w-none">
          <MDXContent content={post.content} />
        </div>
      </article>
    </PageWrapper>
  )
}
