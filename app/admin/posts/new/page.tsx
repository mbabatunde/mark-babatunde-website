"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export default function NewPostPage() {
  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState("")
  const [excerpt, setExcerpt] = useState("")
  const [content, setContent] = useState("")
  const [published, setPublished] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  const supabase = createClient()

  function handleTitleChange(value: string) {
    setTitle(value)
    if (!slug || slug === generateSlug(title)) {
      setSlug(generateSlug(value))
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    const { error: insertError } = await supabase.from("posts").insert({
      title,
      slug,
      excerpt,
      content,
      published,
    })

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    router.push("/admin/posts")
    router.refresh()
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

      <h1 className="mb-6 text-2xl font-semibold text-foreground">New Post</h1>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        <FieldGroup>
          <Field>
            <FieldLabel>Title</FieldLabel>
            <Input
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              required
              placeholder="My Awesome Post"
            />
          </Field>

          <Field>
            <FieldLabel>Slug</FieldLabel>
            <Input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              required
              placeholder="my-awesome-post"
            />
          </Field>

          <Field>
            <FieldLabel>Excerpt (optional)</FieldLabel>
            <Textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="A brief summary of your post..."
              rows={2}
            />
          </Field>

          <Field>
            <FieldLabel>Content (Markdown)</FieldLabel>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              placeholder="Write your post content in Markdown..."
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
            Publish immediately
          </label>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="flex gap-3">
          <Button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Post"}
          </Button>
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/posts">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  )
}
