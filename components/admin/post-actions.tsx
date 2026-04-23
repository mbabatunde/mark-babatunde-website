"use client"

import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2 } from "lucide-react"
import Link from "next/link"
import type { Post } from "@/lib/types"

interface PostActionsProps {
  post: Post
}

export function PostActions({ post }: PostActionsProps) {
  const router = useRouter()
  const supabase = createClient()

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this post?")) return

    await supabase.from("posts").delete().eq("id", post.id)
    router.refresh()
  }

  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="icon" asChild>
        <Link href={`/admin/posts/${post.id}`}>
          <Pencil className="h-4 w-4" />
          <span className="sr-only">Edit</span>
        </Link>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={handleDelete}
        className="text-destructive hover:text-destructive"
      >
        <Trash2 className="h-4 w-4" />
        <span className="sr-only">Delete</span>
      </Button>
    </div>
  )
}
