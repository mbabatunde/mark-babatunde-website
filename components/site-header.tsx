import Link from "next/link"
import { Glyph } from "@/components/glyph"
import { COLUMN } from "@/lib/layout"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "./theme-toggle"

// Navigation lives in the dock along the bottom; the header just names the site.
export function SiteHeader() {
  return (
    <header className={cn(COLUMN, "flex items-center justify-between gap-6 py-5 sm:py-7")}>
      <a href="#content" className="skip-link">
        Skip to content
      </a>
      <Link
        href="/"
        data-glyph-host
        className="press -ml-1 inline-flex min-h-11 items-center gap-2.5 rounded-full pr-2 pl-1 font-medium tracking-tight"
      >
        <Glyph shape="icosa" className="size-6" />
        Mark Babatunde
      </Link>
      <div className="-mr-2">
        <ThemeToggle />
      </div>
    </header>
  )
}
