"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { PostEditor } from "@/components/admin/post-editor"
import { createClient } from "@/lib/supabase/client"
import type { Post } from "@/lib/types"

export default function EditPostPage() {
  const [post, setPost] = useState<Post | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const params = useParams<{ id: string }>()

  useEffect(() => {
    async function fetchPost() {
      const supabase = createClient()
      const { data, error: fetchError } = await supabase
        .from("posts")
        .select("*")
        .eq("id", params.id)
        .single()

      if (fetchError) {
        setError(fetchError.message)
      } else {
        setPost(data as Post)
      }
      setLoading(false)
    }

    void fetchPost()
  }, [params.id])

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading post…</p>
  }

  if (error || !post) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {error || "Post not found."}
      </p>
    )
  }

  return <PostEditor post={post} />
}
