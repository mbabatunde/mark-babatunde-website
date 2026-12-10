import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface SectionProps {
  title?: string
  /** Adds a "View all" link to the page the section previews. */
  href?: string
  className?: string
  children: React.ReactNode
}

export function Section({ title, href, className, children }: SectionProps) {
  const id = title ? `section-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : undefined
  return (
    <section aria-labelledby={id} className={className}>
      {title && (
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 id={id} className="text-xl font-semibold tracking-[-0.02em]">
            {title}
          </h2>
          {href && (
            <Link
              href={href}
              className="group inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              View all
              <ArrowRight
                className="size-3.5 transition-transform group-hover:translate-x-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Link>
          )}
        </div>
      )}
      {children}
    </section>
  )
}

/** Sections stacked with the page's standard rhythm. */
export function Sections({ children }: { children: React.ReactNode }) {
  return <div className="space-y-20 sm:space-y-28">{children}</div>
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
          {external && (
            <ArrowUpRight
              className="ml-1 inline size-3.5 align-[-0.1em] text-muted-foreground"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          )}
        </span>
        {meta != null && meta !== "" && (
          <span className="tabular shrink-0 text-sm text-muted-foreground">{meta}</span>
        )}
      </span>
      {description && <span className="mt-1.5 block text-sm text-muted-foreground">{description}</span>}
    </>
  )

  const className = "block py-5"
  if (!href) return <li className={className}>{body}</li>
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
  return <ul className={cn("divide-y divide-border border-y border-border", className)}>{children}</ul>
}

/** Muted running text, for intros and empty states. */
export function Note({ children }: { children: React.ReactNode }) {
  return <p className="text-pretty text-muted-foreground">{children}</p>
}
