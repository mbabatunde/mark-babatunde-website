import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { format } from "date-fns"
import { PostActions } from "@/components/admin/post-actions"
import type { Post } from "@/lib/types"

async function getPosts(): Promise<Post[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false })
  return data || []
}

export default async function AdminPostsPage() {
  const posts = await getPosts()

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-foreground">Posts</h1>
        <Button asChild>
          <Link href="/admin/posts/new">
            <Plus className="mr-2 h-4 w-4" />
            New Post
          </Link>
        </Button>
      </div>

      {posts.length > 0 ? (
        <div className="divide-y divide-border rounded-lg border border-border">
          {posts.map((post) => (
            <div
              key={post.id}
              className="flex items-center justify-between p-4"
            >
              <div className="min-w-0 flex-1">
                <Link
                  href={`/admin/posts/${post.id}`}
                  className="font-medium text-foreground hover:underline"
                >
                  {post.title}
                </Link>
                <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                  <span>{format(new Date(post.created_at), "MMM d, yyyy")}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      post.published
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                    }`}
                  >
                    {post.published ? "Published" : "Draft"}
                  </span>
                </div>
              </div>
              <PostActions post={post} />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16 text-center">
          <p className="mb-4 text-muted-foreground">No posts yet</p>
          <Button asChild>
            <Link href="/admin/posts/new">
              <Plus className="mr-2 h-4 w-4" />
              Create your first post
            </Link>
          </Button>
        </div>
      )}
    </div>
  )
}
