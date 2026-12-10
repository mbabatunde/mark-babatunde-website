import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Glyph, type GlyphShape } from "@/components/glyph"
import { SHAPES } from "@/lib/nav"
import { cn } from "@/lib/utils"

interface SectionProps {
  title?: string
  /** Adds a "View all" link to the page the section previews. */
  href?: string
  /** A small solid beside the title; defaults to the section's own. */
  shape?: GlyphShape
  className?: string
  children: React.ReactNode
}

// An index layout: a narrow label column on the left, the content on the right.
// On phones the label sits above the content.
export function Section({ title, href, shape, className, children }: SectionProps) {
  const id = title ? `section-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : undefined
  const glyph = shape ?? (title ? SHAPES[title] : undefined)
  return (
    <section
      aria-labelledby={id}
      data-glyph-host={glyph ? "" : undefined}
      className={cn("grid gap-5 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-10", className)}
    >
      {title && (
        <div className="flex items-center justify-between gap-4 md:sticky md:top-8 md:flex-col md:items-start md:justify-start md:gap-2 md:self-start">
          <h2 id={id} className="flex items-center gap-2.5 text-sm font-medium">
            {glyph && <Glyph shape={glyph} className="size-5" />}
            {title}
          </h2>
          {href && (
            <Link
              href={href}
              className="press -mx-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm text-muted-foreground hover:bg-secondary/60 hover:text-foreground active:bg-secondary pointer-coarse:min-h-11"
            >
              View all
              <ArrowRight className="nudge-x size-3.5" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
      <div className={cn("min-w-0", !title && "md:col-start-2")}>{children}</div>
    </section>
  )
}

/** Sections stacked with the page's standard rhythm. */
export function Sections({ children }: { children: React.ReactNode }) {
  return <div className="space-y-16 sm:space-y-24">{children}</div>
}

function isExternal(href: string) {
  return /^https?:\/\//.test(href)
}

interface RowProps {
  title: React.ReactNode
  description?: string | null
  /** Right-aligned and muted: a date, a count, a duration. */
  meta?: React.ReactNode
  href?: string | null
}

// A title with its meta on one line and the description under it.
export function Row({ title, description, meta, href }: RowProps) {
  const external = href ? isExternal(href) : false
  const body = (
    <>
      <span className="flex items-baseline justify-between gap-4">
        <span className="min-w-0 font-medium">
          <span className={href ? "row-link" : undefined}>{title}</span>
          {external ? (
            <ArrowUpRight
              className="nudge-xy ml-1 inline size-3.5 align-[-0.1em] text-muted-foreground group-hover:text-foreground"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          ) : (
            href && (
              // Slides in on hover to show where the row goes.
              <ArrowRight
                className="ml-1 inline size-3.5 -translate-x-1 align-[-0.1em] text-muted-foreground opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:translate-x-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            )
          )}
        </span>
        {meta != null && meta !== "" && (
          <span className="tabular shrink-0 text-sm text-muted-foreground transition-colors group-hover:text-foreground">
            {meta}
          </span>
        )}
      </span>
      {description && <span className="mt-1.5 block text-sm text-muted-foreground">{description}</span>}
    </>
  )

  if (!href) return <li className="block py-5">{body}</li>
  // Pressing dims the row briefly, so a tap reads as a tap.
  const className = "group block py-5 transition-opacity active:opacity-60"
  return (
    <li>
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
          {body}
        </a>
      ) : (
        <Link href={href} className={className}>
          {body}
        </Link>
      )}
    </li>
  )
}

export function Rows({ children, className }: { children: React.ReactNode; className?: string }) {
  return <ul className={cn("dim-siblings divide-y divide-border border-y border-border", className)}>{children}</ul>
}

/** Muted running text, for intros and empty states. */
export function Note({ children }: { children: React.ReactNode }) {
  return <p className="text-pretty text-muted-foreground">{children}</p>
}
