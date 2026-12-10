import { COLUMN } from "@/lib/layout"
import { SiteFooter } from "./site-footer"
import { SiteHeader } from "./site-header"

interface PageWrapperProps {
  /** A centered page title. Omit when the page draws its own top. */
  title?: string
  description?: React.ReactNode
  children: React.ReactNode
}

export function PageWrapper({ title, description, children }: PageWrapperProps) {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className={`${COLUMN} flex-1 pb-24 sm:pb-32`}>
        {title && (
          <div className="pt-16 pb-16 text-center sm:pt-24 sm:pb-20">
            <h1 className="text-title font-semibold">{title}</h1>
            {description && <p className="mx-auto mt-5 max-w-md text-muted-foreground">{description}</p>}
          </div>
        )}
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}
