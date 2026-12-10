"use client"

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

  return (
    <header className={cn(COLUMN, "flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-6 sm:py-8")}>
      <Link href="/" className="font-medium tracking-tight">
        Mark Babatunde
      </Link>
      <div className="-mr-2 flex items-center sm:order-last">
        <ThemeToggle />
      </div>
      {/* On phones the links take their own row under the name. */}
      <nav aria-label="Sections" className="-mx-3 w-full overflow-x-auto sm:mx-0 sm:ml-auto sm:w-auto">
        <ul className="flex items-center gap-0.5 text-sm">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={current(link.href) ? "page" : undefined}
                className={cn(
                  "block rounded-full px-3 py-1.5 whitespace-nowrap transition-colors",
                  current(link.href)
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground"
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
