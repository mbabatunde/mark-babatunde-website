import { COLUMN } from "@/lib/layout"
import { PageTitle } from "./page-title"
import { SiteFooter } from "./site-footer"

interface PageWrapperProps {
  /** The page title. Omit when the page draws its own top. */
  title?: string
  description?: React.ReactNode
  children: React.ReactNode
}

// The header lives in the root layout; this is everything under it.
export function PageWrapper({ title, description, children }: PageWrapperProps) {
  return (
    <div className="flex flex-1 flex-col">
      <main id="content" tabIndex={-1} className={`${COLUMN} flex-1 scroll-mt-4 pb-24 outline-none sm:pb-32`}>
        {title && <PageTitle title={title} description={description} />}
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}
