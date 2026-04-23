"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "./theme-toggle"
import { Button } from "@/components/ui/button"
import { Home, Pencil, Camera, BookOpen, Music, Activity, Signal } from "lucide-react" // Icons used in mobile nav

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/blog", label: "Blog", icon: Pencil },
  { href: "/photos", label: "Photos", icon: Camera },
  { href: "/books", label: "Books", icon: BookOpen },
  { href: "/music", label: "Music", icon: Music },
  { href: "/activity", label: "Activity", icon: Activity },
  { href: "/status", label: "Status", icon: Signal },
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4">
        <div className="flex items-center">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            <img
              src="/avatar.jpeg"
              alt="Mark Babatunde"
              className="size-8 rounded-full object-cover ring-2 ring-primary/20 transition-all hover:ring-primary/40"
            />
            <span className="hidden whitespace-nowrap sm:inline">Mark Babatunde</span>
          </Link>
        </div>
        <div className="hidden items-center gap-2 sm:flex sm:ml-8">
          {navItems.slice(1).map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <Button
                key={item.href}
                variant={isActive ? "secondary" : "ghost"}
                size="sm"
                asChild
                className={cn(
                  "gap-1.5 text-sm",
                  isActive && "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
                )}
              >
                <Link href={item.href}>
                  {item.label}
                </Link>
              </Button>
            )
          })}
        </div>
        <ThemeToggle />
      </nav>
    </header>
  )
}

export function MobileNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/50 bg-background/80 backdrop-blur-xl sm:hidden">
      <div className="mx-auto flex h-16 max-w-2xl items-center justify-around px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 rounded-xl px-3 py-2 transition-all",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon className={cn("size-5", isActive && "text-primary")} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
