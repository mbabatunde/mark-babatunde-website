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
  /** The home page: fills the screen, with a one-line footer. */
  bare?: boolean
}

// The header lives in the root layout; this is everything under it.
export function PageWrapper({ title, description, children, snug = false, bare = false }: PageWrapperProps) {
  return (
    <div className="flex flex-1 flex-col">
      <main
        id="content"
        tabIndex={-1}
        className={cn(
          COLUMN,
          "flex-1 scroll-mt-4 pb-16 outline-none sm:pb-24",
          snug && "pb-2 sm:pb-4 lg:pb-6",
          bare && "flex flex-col pb-10 phone-short:pb-8 phone-tiny:pb-6 sm:pb-16 lg:pb-12 short:pb-8"
        )}
      >
        {title && <PageTitle title={title} description={description} />}
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}
