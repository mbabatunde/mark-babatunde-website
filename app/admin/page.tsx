import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { FileText, Image, BookOpen, Music } from "lucide-react"

async function getCounts() {
  const supabase = await createClient()
  
  const [posts, photos, books, albums] = await Promise.all([
    supabase.from("posts").select("id", { count: "exact", head: true }),
    supabase.from("photos").select("id", { count: "exact", head: true }),
    supabase.from("books").select("id", { count: "exact", head: true }),
    supabase.from("albums").select("id", { count: "exact", head: true }),
  ])

  return {
    posts: posts.count || 0,
    photos: photos.count || 0,
    books: books.count || 0,
    albums: albums.count || 0,
  }
}

export default async function AdminDashboard() {
  const counts = await getCounts()

  const sections = [
    {
      title: "Posts",
      count: counts.posts,
      href: "/admin/posts",
      icon: FileText,
      description: "Manage blog posts",
    },
    {
      title: "Photos",
      count: counts.photos,
      href: "/admin/photos",
      icon: Image,
      description: "Upload and manage photos",
    },
    {
      title: "Books",
      count: counts.books,
      href: "/admin/books",
      icon: BookOpen,
      description: "Track your reading",
    },
    {
      title: "Music",
      count: counts.albums,
      href: "/admin/music",
      icon: Music,
      description: "Add albums you listen to",
    },
  ]

  return (
    <div>
      <h1 className="mb-8 text-2xl font-semibold text-foreground">Dashboard</h1>
      
      <div className="grid gap-4 sm:grid-cols-2">
        {sections.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="group rounded-lg border border-border bg-card p-6 transition-colors hover:bg-muted/50"
          >
            <div className="mb-4 flex items-center justify-between">
              <section.icon className="h-6 w-6 text-muted-foreground" />
              <span className="text-2xl font-semibold text-foreground">
                {section.count}
              </span>
            </div>
            <h2 className="font-medium text-foreground">{section.title}</h2>
            <p className="text-sm text-muted-foreground">{section.description}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
