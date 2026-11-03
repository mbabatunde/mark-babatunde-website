"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "motion/react"
import { Camera, Disc3, FolderOpen, LibraryBig, PenLine } from "lucide-react"
import { cn } from "@/lib/utils"
import { LiquidGlassFilter } from "./liquid-glass-filter"
import { ThemeToggle } from "./theme-toggle"

const navItems = [
  { href: "/blog", label: "Writing", icon: PenLine },
  { href: "/projects", label: "Projects", icon: FolderOpen },
  { href: "/books", label: "Books", icon: LibraryBig },
  { href: "/music", label: "Music", icon: Disc3 },
  { href: "/photos", label: "Photos", icon: Camera },
]

// Quick and only lightly springy, like the iOS tab bar selection.
const lensSpring = { type: "spring", bounce: 0.18, duration: 0.32 } as const

// The glass thickens once content starts sliding underneath it.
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
  const barRef = useRef<HTMLElement>(null)
  const tabBarRef = useRef<HTMLElement>(null)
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
      <header className="site-nav sticky top-0 z-50 w-full px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 sm:pt-4">
        <nav
          ref={barRef}
          data-scrolled={scrolled || undefined}
          className="liquid-glass relative mx-auto flex h-13 max-w-2xl items-center justify-between gap-4 rounded-full pl-5 pr-1.5 lg:max-w-5xl"
        >
          <LiquidGlassFilter id="nav-glass" targetRef={barRef} />
          <Link
            href="/"
            className="shrink-0 text-sm font-semibold tracking-tight text-foreground"
          >
            Mark Babatunde
          </Link>
          {/* Phones get the bottom tab bar instead. */}
          <div
            className="ml-auto hidden items-center gap-0.5 sm:flex"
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
                    "relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-[0.8rem] transition-colors",
                    active
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-lens"
                      className="liquid-glass-lens absolute inset-0 rounded-full"
                      transition={lensSpring}
                    />
                  )}
                  {hovered === item.href && (
                    <motion.span
                      layoutId="nav-hover"
                      className="liquid-glass-hover absolute inset-0 rounded-full"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={lensSpring}
                    />
                  )}
                  <span className="relative">{item.label}</span>
                </Link>
              )
            })}
          </div>
          <ThemeToggle />
        </nav>
      </header>

      <nav
        ref={tabBarRef}
        aria-label="Sections"
        data-scrolled={scrolled || undefined}
        className="site-tabbar liquid-glass fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 flex h-16 items-stretch rounded-full p-1.5 sm:hidden"
      >
        <LiquidGlassFilter id="tab-glass" targetRef={tabBarRef} />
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
                "relative flex flex-1 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-full text-[0.65rem] transition-[color,transform] duration-200 [-webkit-tap-highlight-color:transparent] active:scale-90",
                active ? "font-medium text-foreground" : "text-muted-foreground"
              )}
            >
              {active && (
                <motion.span
                  layoutId="tab-lens"
                  className="liquid-glass-lens absolute inset-0 rounded-full"
                  transition={lensSpring}
                />
              )}
              <Icon className="relative size-5" strokeWidth={active ? 2.2 : 1.8} />
              <span className="relative">{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
