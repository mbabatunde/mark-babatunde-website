import { COLUMN } from "@/lib/layout"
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
        {title && (
          <div className="pt-12 pb-14 sm:pt-20 sm:pb-20">
            <h1 className="text-title font-semibold">{title}</h1>
            {description && <p className="mt-4 max-w-md text-pretty text-muted-foreground">{description}</p>}
          </div>
        )}
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}
