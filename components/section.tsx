import Link from "next/link"
import { cn } from "@/lib/utils"

interface SectionProps {
  /** The label in the left column. Omit for an unlabelled block. */
  title?: string
  /** Makes the label a link, to the page the section previews. */
  href?: string
  className?: string
  children: React.ReactNode
}

// A muted label on the left and rows on the right; on phones the label sits
// above the rows.
export function Section({ title, href, className, children }: SectionProps) {
  const id = title ? `section-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : undefined
  return (
    <section
      aria-labelledby={id}
      className={cn("grid gap-y-3 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-x-4", className)}
    >
      {title ? (
        <h2 id={id} className="text-muted-foreground">
          {href ? (
            <Link href={href} className="transition-colors hover:text-foreground">
              {title}
            </Link>
          ) : (
            title
          )}
        </h2>
      ) : (
        <div aria-hidden="true" className="hidden sm:block" />
      )}
      <div className="min-w-0">{children}</div>
    </section>
  )
}

/** Sections stacked with the page's standard rhythm. */
export function Sections({ children }: { children: React.ReactNode }) {
  return <div className="space-y-12">{children}</div>
}

interface RowProps {
  title: React.ReactNode
  description?: string | null
  /** Right-aligned and muted: a date, a count, a domain. */
  meta?: React.ReactNode
  href?: string | null
  /** An indented sub-row under the one before it. */
  nested?: boolean
  /** Puts the description in full on its own line, at every width. */
  wrap?: boolean
}

function external(href: string) {
  return /^https?:\/\//.test(href)
}

// After a comma on one line, a sentence's closing period reads as noise.
function inline(description: string) {
  return description.replace(/\.$/, "")
}

// On its own line the description reads as a sentence, so it starts with a capital.
function standalone(description: string) {
  return description[0].toUpperCase() + description.slice(1)
}

// One line on wide screens: "Title, description ......... meta". On phones
// the description drops to its own line under the title and meta.
export function Row({ title, description, meta, href, nested, wrap }: RowProps) {
  const body = (
    <>
      <span className={cn("min-w-0", !wrap && "sm:truncate")}>
        {nested && (
          <span aria-hidden="true" className="mr-1.5 text-muted-foreground/70">
            └
          </span>
        )}
        <span className={href ? "row-link" : undefined}>{title}</span>
        {description && !wrap && (
          <span className="hidden text-muted-foreground sm:inline">, {inline(description)}</span>
        )}
      </span>
      {meta != null && meta !== "" && (
        <span className="tabular shrink-0 text-right text-muted-foreground">{meta}</span>
      )}
      {description && (
        <span className={cn("col-span-2 text-pretty text-muted-foreground", !wrap && "sm:hidden", nested && "pl-4")}>
          {standalone(description)}
        </span>
      )}
    </>
  )

  const className = "grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-0.5 py-[3px]"

  if (!href) return <li className={className}>{body}</li>

  return (
    <li>
      {external(href) ? (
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
  return <ul className={cn("-my-[3px] space-y-1.5 sm:space-y-0", className)}>{children}</ul>
}

/** Muted running text inside a section, for intros and empty states. */
export function Note({ children }: { children: React.ReactNode }) {
  return <p className="text-pretty text-muted-foreground">{children}</p>
}
