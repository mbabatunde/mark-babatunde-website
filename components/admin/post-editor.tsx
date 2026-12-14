"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Code2, ImagePlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { MarkdownContent } from "@/components/markdown-content"
import { createClient } from "@/lib/supabase/client"
import type { Post } from "@/lib/types"

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export function PostEditor({ post }: { post?: Post }) {
  const [title, setTitle] = useState(post?.title || "")
  const [slug, setSlug] = useState(post?.slug || "")
  const [excerpt, setExcerpt] = useState(post?.excerpt || "")
  const [content, setContent] = useState(post?.content || "")
  const [published, setPublished] = useState(post?.published || false)
  const [preview, setPreview] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")
  const fileInput = useRef<HTMLInputElement>(null)
  const contentInput = useRef<HTMLTextAreaElement>(null)
  const router = useRouter()
  const supabase = createClient()

  function handleTitleChange(value: string) {
    setTitle(value)
    if (!slug || slug === generateSlug(title)) {
      setSlug(generateSlug(value))
    }
  }

  function appendContent(text: string) {
    setContent((current) => `${current}${current && !current.endsWith("\n") ? "\n\n" : ""}${text}\n`)
    setPreview(false)
    requestAnimationFrame(() => contentInput.current?.focus())
  }

  async function uploadImage(file: File) {
    setUploading(true)
    setError("")

    try {
      const formData = new FormData()
      formData.append("file", file)
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })
      const result: unknown = await response.json()

      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Image upload failed."
        throw new Error(message)
      }

      if (
        typeof result !== "object" ||
        result === null ||
        !("url" in result) ||
        typeof result.url !== "string"
      ) {
        throw new Error("The image upload did not return a URL.")
      }

      const alt = file.name.replace(/\.[^.]+$/, "").replace(/[[\]]/g, "")
      appendContent(`![${alt}](${result.url})`)
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Image upload failed."
      )
    } finally {
      setUploading(false)
      if (fileInput.current) fileInput.current.value = ""
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setLoading(true)

    const values = {
      title,
      slug,
      excerpt: excerpt || null,
      content,
      published,
    }

    const result = post
      ? await supabase.from("posts").update(values).eq("id", post.id)
      : await supabase.from("posts").insert(values)

    if (result.error) {
      setError(result.error.message)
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
        <ArrowLeft className="size-4" />
        Back to posts
      </Link>
      <div className="mb-7">
        <p className="eyebrow mb-2">Writing</p>
        <h1 className="text-2xl font-semibold">
          {post ? "Edit post" : "New post"}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="post-title">Title</FieldLabel>
            <Input
              id="post-title"
              value={title}
              onChange={(event) => handleTitleChange(event.target.value)}
              required
              placeholder="A clear, specific title"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="post-slug">URL</FieldLabel>
            <Input
              id="post-slug"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              required
              placeholder="post-url"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="post-excerpt">Short introduction</FieldLabel>
            <Textarea
              id="post-excerpt"
              value={excerpt}
              onChange={(event) => setExcerpt(event.target.value)}
              placeholder="A sentence or two to introduce the post."
              rows={2}
            />
          </Field>
        </FieldGroup>

        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <FieldLabel htmlFor="post-content">Post content</FieldLabel>
              <p className="mt-1 text-xs text-muted-foreground">
                Markdown supports headings, links, code blocks, images and
                animated GIFs.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={fileInput}
                type="file"
                aria-label="Upload an image"
                accept="image/*"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) void uploadImage(file)
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading}
                onClick={() => fileInput.current?.click()}
              >
                <ImagePlus className="mr-2 size-4" />
                {uploading ? "Uploading…" : "Upload image"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  appendContent("```tsx\n// Add your code here\n```")
                }
              >
                <Code2 className="mr-2 size-4" />
                Code block
              </Button>
              <Button
                type="button"
                variant={preview ? "outline" : "secondary"}
                size="sm"
                aria-pressed={!preview}
                onClick={() => setPreview(false)}
              >
                Write
              </Button>
              <Button
                type="button"
                variant={preview ? "secondary" : "outline"}
                size="sm"
                aria-pressed={preview}
                onClick={() => setPreview(true)}
              >
                Preview
              </Button>
            </div>
          </div>
          {preview ? (
            <div className="min-h-72 rounded-md border border-border p-5 sm:p-8">
              {content ? (
                <div className="prose max-w-none">
                  <MarkdownContent content={content} />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Your post preview will appear here.
                </p>
              )}
            </div>
          ) : (
            <Textarea
              id="post-content"
              ref={contentInput}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              required
              placeholder={`Write in Markdown…\n\n## A section heading\n\nAdd a fenced code block with three backticks, or upload a photo or animated GIF.`}
              rows={20}
              className="min-h-72 resize-y font-mono text-sm leading-6"
            />
          )}
        </section>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="published"
            checked={published}
            onChange={(event) => setPublished(event.target.checked)}
            className="size-4 rounded border-border"
          />
          <label htmlFor="published" className="text-sm">
            {post ? "Published" : "Publish immediately"}
          </label>
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <Button type="submit" disabled={loading || uploading}>
            {loading ? "Saving…" : post ? "Save changes" : "Create post"}
          </Button>
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/posts">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  )
}
