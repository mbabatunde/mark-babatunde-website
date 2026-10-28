"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "./theme-toggle"

const navItems = [
  { href: "/blog", label: "Writing" },
  { href: "/projects", label: "Projects" },
  { href: "/books", label: "Books" },
  { href: "/music", label: "Music" },
  { href: "/photos", label: "Photos" },
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <header className="w-full">
      <nav className="mx-auto flex min-h-16 max-w-2xl items-center justify-between gap-3 px-5 sm:min-h-18 sm:gap-5 sm:px-8 lg:max-w-5xl lg:px-10">
        <Link
          href="/"
          className="shrink-0 text-sm font-semibold tracking-tight text-foreground"
        >
          <span className="sm:hidden">Mark</span>
          <span className="hidden sm:inline">Mark Babatunde</span>
        </Link>
        {/* An auto margin (not justify-end) right-aligns the links but lets
            them overflow to the right, where they can still be scrolled to. */}
        <div className="flex min-w-0 flex-1 overflow-x-auto">
          <div className="ml-auto flex items-center gap-2.5 sm:gap-5">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap py-2 text-[0.8rem] transition-colors",
                  isActive
                    ? "font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            )
          })}
          </div>
        </div>
        <ThemeToggle />
      </nav>
    </header>
  )
}
