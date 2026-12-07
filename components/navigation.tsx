"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "motion/react"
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

// Quick and only lightly springy, like a needle settling on a gauge.
const indicatorSpring = { type: "spring", bounce: 0.18, duration: 0.32 } as const

// The bar gains a hairline once content starts sliding underneath it.
function useScrolled(threshold = 8) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > threshold)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [threshold])

  return scrolled
}

export function Navigation() {
  const pathname = usePathname()
  const scrolled = useScrolled()
  const [hovered, setHovered] = useState<string | null>(null)
  // The tab tapped but not yet loaded. The selection moves to it right away
  // instead of waiting for the new page, so the bar answers the tap instantly.
  const [pending, setPending] = useState<string | null>(null)
  useEffect(() => setPending(null), [pathname])

  // The admin area has its own chrome.
  if (pathname.startsWith("/admin")) return null

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)
  const isSelected = (href: string) => (pending ? pending === href : isActive(href))
  const select = (href: string) => (e: React.MouseEvent) => {
    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) setPending(href)
  }

  return (
    <>
      <header
        data-scrolled={scrolled || undefined}
        className="site-nav sticky top-0 z-50 w-full border-b border-transparent bg-background/85 pt-[env(safe-area-inset-top)] backdrop-blur-md transition-colors duration-300 data-[scrolled]:border-border"
      >
        <nav className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-[0.8rem] font-bold uppercase tracking-[-0.01em] text-foreground"
          >
            <span aria-hidden="true" className="signal-led" />
            Mark Babatunde
          </Link>
          {/* Phones get the bottom tab bar instead. */}
          <div
            className="ml-auto hidden items-center sm:flex"
            onPointerLeave={() => setHovered(null)}
          >
            {navItems.map((item) => {
              const active = isSelected(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  onClick={select(item.href)}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") setHovered(item.href)
                  }}
                  className={cn(
                    "relative whitespace-nowrap px-2.5 py-2 font-mono text-[0.6875rem] uppercase tracking-[0.1em] transition-colors",
                    active || hovered === item.href
                      ? "text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-indicator"
                      className="absolute inset-x-2.5 -bottom-[0.6875rem] h-px bg-signal"
                      transition={indicatorSpring}
                    />
                  )}
                  {item.label}
                </Link>
              )
            })}
          </div>
          <ThemeToggle />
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
                "relative flex flex-1 touch-manipulation flex-col items-center justify-center gap-1 font-mono text-[0.6rem] uppercase tracking-[0.08em] transition-[color,transform] duration-200 [-webkit-tap-highlight-color:transparent] active:scale-95",
                active ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {active && (
                <motion.span
                  layoutId="tab-indicator"
                  className="absolute inset-x-4 top-0 h-0.5 bg-signal"
                  transition={indicatorSpring}
                />
              )}
              <Icon className="size-5" strokeWidth={active ? 2 : 1.6} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
