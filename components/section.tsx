import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { imageSources } from "@/lib/image"
import { cn } from "@/lib/utils"

interface SectionProps {
  title?: string
  /** Adds a "View all" link to the page the section previews. */
  href?: string
  className?: string
  /** A tight section for the one-screen home page: the heading sits above the content, at every size. */
  compact?: boolean
  children: React.ReactNode
}

// An index layout: a narrow label column on the left, the content on the right.
// On phones the label sits above the content.
export function Section({ title, href, className, compact = false, children }: SectionProps) {
  const id = title ? `section-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : undefined
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "grid gap-5 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-10",
        compact && "content-start gap-3 phone-tiny:gap-2 md:grid-cols-1 md:gap-3",
        className
      )}
    >
      {title && (
        <div
          className={cn(
            "flex items-center justify-between gap-4 md:sticky md:top-8 md:flex-col md:items-start md:justify-start md:gap-2 md:self-start",
            // min-h-7 matches the View all link, so headings line up across columns.
            compact && "md:static md:min-h-7 md:flex-row md:items-center md:justify-between md:gap-4"
          )}
        >
          <h2 id={id} className="text-sm font-medium">
            {title}
          </h2>
          {href && (
            <Link
              href={href}
              className={cn(
                "press -mx-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm text-muted-foreground hover:bg-secondary/60 hover:text-foreground active:bg-secondary pointer-coarse:min-h-11",
                // Keeps the 44px tap target without making the heading taller.
                compact && "pointer-coarse:-my-2.5"
              )}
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
export function Sections({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("space-y-16 sm:space-y-24", className)}>{children}</div>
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
  /** A slim row without the description, for the one-screen home page. */
  compact?: boolean
  /** A small picture before the text, such as an album or book cover. */
  image?: string | null
  /**
   * square: cropped to a square, for album art. book: the whole cover at its
   * own proportions, centred in a fixed slot so the titles still line up.
   */
  imageShape?: "square" | "book"
}

// A title with its meta on one line and the description under it.
export function Row({ title, description, meta, href, compact = false, image, imageShape = "square" }: RowProps) {
  const external = href ? isExternal(href) : false
  const text = (
    <>
      {/* In a narrow desktop column, the meta moves under the title so the title gets the full width. */}
      <span
        className={cn(
          "flex items-baseline justify-between gap-4",
          compact && "lg:flex-col lg:items-start lg:gap-1"
        )}
      >
        <span className={cn("min-w-0 font-medium", compact && "truncate")}>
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
      {description && (
        <span className={cn("mt-1.5 block text-sm text-muted-foreground", compact && "hidden")}>{description}</span>
      )}
    </>
  )
  // The picture is decoration: the title beside it already names the row.
  const body = image ? (
    <span className="flex items-center gap-4">
      {imageShape === "book" ? (
        <span className="flex h-12 w-10 shrink-0 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            // Drawn at most 40px wide: no need for the full-size cover.
            {...imageSources(image, 32, 48, "40px")}
            alt=""
            width={32}
            height={48}
            loading="lazy"
            decoding="async"
            className="media-frame h-12 w-auto max-w-full rounded-[3px] bg-muted object-contain"
          />
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          {...imageSources(image, 48, 48, "48px")}
          alt=""
          width={48}
          height={48}
          loading="lazy"
          decoding="async"
          className="media-frame size-12 shrink-0 rounded-md bg-muted object-cover"
        />
      )}
      <span className="min-w-0 flex-1">{text}</span>
    </span>
  ) : (
    text
  )

  const padding = compact ? "py-1.5 sm:py-3 lg:py-3.5" : image ? "py-3.5" : "py-5"
  if (!href) return <li className={cn("block", padding)}>{body}</li>
  // Pressing dims the row briefly, so a tap reads as a tap.
  const className = cn("group block transition-opacity active:opacity-60", padding)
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

/** One month inside a year's Section: a small label over its rows. */
export function Month({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="not-first:mt-10">
      <h3 className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</h3>
      {children}
    </div>
  )
}
