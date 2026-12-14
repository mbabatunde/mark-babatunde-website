import { COLUMN } from "@/lib/layout"
import { cn } from "@/lib/utils"
import { PageTitle } from "@/components/page-title"
import { SiteFooter } from "@/components/site-footer"

interface PageWrapperProps {
  /** The page title. Omit when the page draws its own top. */
  title?: string
  description?: React.ReactNode
  children: React.ReactNode
  /** Trims the bottom spacing on phones and desktop, for a page laid out to fit one screen. */
  snug?: boolean
}

// The header lives in the root layout; this is everything under it.
export function PageWrapper({ title, description, children, snug = false }: PageWrapperProps) {
  return (
    <div className="flex flex-1 flex-col">
      <main
        id="content"
        tabIndex={-1}
        className={cn(COLUMN, "flex-1 scroll-mt-4 pb-24 outline-none sm:pb-32", snug && "pb-2 sm:pb-4 lg:pb-6")}
      >
        {title && <PageTitle title={title} description={description} />}
        {children}
      </main>
      <SiteFooter snug={snug} />
    </div>
  )
}
