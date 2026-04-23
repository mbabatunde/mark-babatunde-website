"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import type { Post } from "@/lib/types"

export default function EditPostPage() {
  const [post, setPost] = useState<Post | null>(null)
  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState("")
  const [excerpt, setExcerpt] = useState("")
  const [content, setContent] = useState("")
  const [published, setPublished] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState("")
  const router = useRouter()
  const params = useParams()
  const supabase = createClient()

  useEffect(() => {
    async function fetchPost() {
      const { data } = await supabase
        .from("posts")
        .select("*")
        .eq("id", params.id)
        .single()

      if (data) {
        setPost(data)
        setTitle(data.title)
        setSlug(data.slug)
        setExcerpt(data.excerpt || "")
        setContent(data.content)
        setPublished(data.published)
      }
      setFetching(false)
    }

    fetchPost()
  }, [params.id, supabase])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    const { error: updateError } = await supabase
      .from("posts")
      .update({
        title,
        slug,
        excerpt,
        content,
        published,
      })
      .eq("id", params.id)

    if (updateError) {
      setError(updateError.message)
      setLoading(false)
      return
    }

    router.push("/admin/posts")
    router.refresh()
  }

  if (fetching) {
    return <div className="text-muted-foreground">Loading...</div>
  }

  if (!post) {
    return <div className="text-muted-foreground">Post not found</div>
  }

  return (
    <div>
      <Link
        href="/admin/posts"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to posts
      </Link>

      <h1 className="mb-6 text-2xl font-semibold text-foreground">Edit Post</h1>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        <FieldGroup>
          <Field>
            <FieldLabel>Title</FieldLabel>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </Field>

          <Field>
            <FieldLabel>Slug</FieldLabel>
            <Input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              required
            />
          </Field>

          <Field>
            <FieldLabel>Excerpt (optional)</FieldLabel>
            <Textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              rows={2}
            />
          </Field>

          <Field>
            <FieldLabel>Content (Markdown)</FieldLabel>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={15}
              className="font-mono text-sm"
            />
          </Field>
        </FieldGroup>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="published"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="h-4 w-4 rounded border-border"
          />
          <label htmlFor="published" className="text-sm text-foreground">
            Published
          </label>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="flex gap-3">
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </Button>
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/posts">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  )
}
