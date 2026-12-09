import Link from "next/link"
import { SiteFooter } from "./site-footer"
import { ThemeToggle } from "./theme-toggle"

interface Crumb {
  href: string
  label: string
}

interface PageWrapperProps {
  /** The page's own name, shown as its heading. Omit on the homepage, where
      the site name is the heading, and on pages that set their own. */
  title?: string
  /** Pages between the homepage and this one, e.g. Writing above a post. */
  parents?: Crumb[]
  children: React.ReactNode
}

// Every page is one narrow column: a header with the breadcrumb and a
// hairline under it, then the page's sections.
export function PageWrapper({ title, parents = [], children }: PageWrapperProps) {
  return (
    <div className="site mx-auto flex min-h-svh w-full max-w-[36rem] flex-col px-5 pt-14 sm:pt-20">
      <header className="flex items-center justify-between gap-4 border-b border-border pb-3">
        {title || parents.length > 0 ? (
          <nav aria-label="Breadcrumb" className="min-w-0">
            <ol className="flex min-w-0 items-center gap-1.5">
              {[{ href: "/", label: "Mark Babatunde" }, ...parents].map((crumb, i, crumbs) => (
                <li key={crumb.href} className="flex shrink-0 items-center gap-1.5">
                  <Link href={crumb.href} className="text-muted-foreground transition-colors hover:text-foreground">
                    {crumb.label}
                  </Link>
                  {(title || i < crumbs.length - 1) && (
                    <span aria-hidden="true" className="text-muted-foreground/60">/</span>
                  )}
                </li>
              ))}
              {title && (
                <li className="min-w-0">
                  <h1 aria-current="page" className="truncate">{title}</h1>
                </li>
              )}
            </ol>
          </nav>
        ) : (
          <h1>Mark Babatunde</h1>
        )}
        <ThemeToggle />
      </header>
      <main className="flex-1 pt-10 pb-16 sm:pt-12">{children}</main>
      <SiteFooter />
    </div>
  )
}
