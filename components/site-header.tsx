"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { COLUMN } from "@/lib/layout"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "./theme-toggle"

const LINKS = [
  { href: "/blog", label: "Writing" },
  { href: "/projects", label: "Projects" },
  { href: "/books", label: "Books" },
  { href: "/music", label: "Music" },
  { href: "/photos", label: "Photos" },
]

export function SiteHeader() {
  const pathname = usePathname()
  const current = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
  const nav = useRef<HTMLElement>(null)

  // On a narrow phone the links scroll sideways; keep the current page's
  // link in view after each navigation.
  useEffect(() => {
    const link = nav.current?.querySelector<HTMLElement>('[aria-current="page"]')
    link?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [pathname])

  return (
    <header className={cn(COLUMN, "flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-6 sm:py-8")}>
      <a href="#content" className="skip-link">
        Skip to content
      </a>
      <Link
        href="/"
        className="press -mx-1 inline-flex items-center rounded-md px-1 font-medium tracking-tight hover:opacity-70 pointer-coarse:min-h-11"
      >
        Mark Babatunde
      </Link>
      <div className="-mr-2 flex items-center sm:order-last">
        <ThemeToggle />
      </div>
      {/* On phones the links take their own row under the name. */}
      <nav ref={nav} aria-label="Sections" className="nav-scroller -mx-3 w-full overflow-x-auto sm:mx-0 sm:ml-auto sm:w-auto">
        <ul className="flex w-max items-center gap-0.5 px-0.5 text-sm">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={current(link.href) ? "page" : undefined}
                className={cn(
                  "press flex items-center rounded-full px-3 py-1.5 whitespace-nowrap pointer-coarse:min-h-11",
                  current(link.href)
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground active:bg-secondary"
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
