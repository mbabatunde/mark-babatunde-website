"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Camera, Disc3, FolderOpen, LibraryBig, PenLine } from "lucide-react"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "./theme-toggle"

const navItems = [
  { href: "/blog", label: "Writing", icon: PenLine },
  { href: "/projects", label: "Projects", icon: FolderOpen },
  { href: "/books", label: "Books", icon: LibraryBig },
  { href: "/music", label: "Music", icon: Disc3 },
  { href: "/photos", label: "Photos", icon: Camera },
]

// Pages that open on a photo. The bar starts clear on these, so it's right
// on the first paint instead of flashing solid until the page measures.
const HERO_PATHS = new Set(["/", "/blog", "/projects", "/books", "/music", "/photos", "/activity"])

const NAV_HEIGHT = 56

// True while the page's photo hero is still under the bar.
function useOverHero(pathname: string) {
  const [pastHero, setPastHero] = useState<{ path: string; past: boolean } | null>(null)

  useEffect(() => {
    const hero = document.querySelector("[data-hero]")
    if (!hero) return
    const observer = new IntersectionObserver(
      ([entry]) => setPastHero({ path: pathname, past: !entry.isIntersecting }),
      { rootMargin: `-${NAV_HEIGHT}px 0px 0px 0px` }
    )
    observer.observe(hero)
    return () => observer.disconnect()
  }, [pathname])

  const past = pastHero?.path === pathname && pastHero.past
  return HERO_PATHS.has(pathname) && !past
}

export function Navigation() {
  const pathname = usePathname()
  const overHero = useOverHero(pathname)
  // The tab tapped but not yet loaded. The selection moves to it right away
  // instead of waiting for the new page, and is dropped once the route moves.
  const [pending, setPending] = useState<{ href: string; from: string } | null>(null)
  const pendingHref = pending?.from === pathname ? pending.href : null

  // The admin area has its own chrome.
  if (pathname.startsWith("/admin")) return null

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
  const isSelected = (href: string) => (pendingHref ? pendingHref === href : isActive(href))
  const select = (href: string) => (e: React.MouseEvent) => {
    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      setPending({ href, from: pathname })
    }
  }

  return (
    <>
      <header
        data-over-hero={overHero || undefined}
        className={cn(
          "site-nav sticky top-0 z-50 w-full border-b pt-[env(safe-area-inset-top)] transition-colors duration-200",
          overHero
            ? "border-transparent bg-transparent text-white"
            : "border-border bg-background text-foreground"
        )}
      >
        <nav className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="shrink-0 text-[0.9375rem] font-semibold tracking-[-0.01em]">
            Mark Babatunde
          </Link>
          {/* Phones get the bottom tab bar instead. */}
          <div className="ml-auto hidden items-center gap-1 sm:flex">
            {navItems.map((item) => {
              const active = isSelected(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  onClick={select(item.href)}
                  className={cn(
                    "relative whitespace-nowrap px-2.5 py-2 text-sm transition-colors",
                    active
                      ? "font-medium"
                      : overHero
                        ? "text-white/75 hover:text-white"
                        : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {/* Moves instantly: tab switches shouldn't animate. */}
                  {active && <span aria-hidden="true" className="absolute inset-x-2.5 -bottom-2.25 h-0.5 bg-signal" />}
                  {item.label}
                </Link>
              )
            })}
          </div>
          <ThemeToggle
            className={overHero ? "text-white/80 hover:bg-white/10 hover:text-white" : undefined}
          />
        </nav>
      </header>

      <nav
        aria-label="Sections"
        className="site-tabbar fixed inset-x-0 bottom-0 z-50 flex h-[calc(4rem+env(safe-area-inset-bottom))] items-stretch border-t border-border bg-background px-1 pb-[env(safe-area-inset-bottom)] sm:hidden"
      >
        {navItems.map((item) => {
          const active = isSelected(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              onClick={select(item.href)}
              className={cn(
                "relative flex flex-1 touch-manipulation flex-col items-center justify-center gap-1 text-[0.6875rem] transition-[color,transform] duration-200 [-webkit-tap-highlight-color:transparent] active:scale-95",
                active ? "font-medium text-foreground" : "text-muted-foreground"
              )}
            >
              {active && <span aria-hidden="true" className="absolute inset-x-5 top-0 h-0.5 bg-signal" />}
              <Icon className="size-5" strokeWidth={active ? 2 : 1.5} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
