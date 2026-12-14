import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ThemeToggle } from "@/components/theme-toggle"

const adminNav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/posts", label: "Posts" },
  { href: "/admin/photos", label: "Photos" },
  { href: "/admin/apple-music", label: "Apple Music" },
]

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/admin/login")
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex min-h-14 max-w-5xl flex-wrap items-center justify-between gap-x-6 px-4 py-2 sm:py-0">
          <div className="flex items-center gap-6 max-sm:contents">
            <Link href="/admin" className="font-medium text-foreground">
              Admin
            </Link>
            <nav aria-label="Admin" className="flex items-center gap-1 max-sm:order-last max-sm:-mx-3 max-sm:w-full max-sm:overflow-x-auto">
              {adminNav.slice(1).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              View Site
            </Link>
            <ThemeToggle />
            <form action="/admin/logout" method="POST">
              <button
                type="submit"
                className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Logout
              </button>
            </form>
          </div>
        </div>
      </header>
      <main id="content" className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  )
}
