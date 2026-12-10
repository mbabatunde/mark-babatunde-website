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
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-24 sm:px-8">
        {title && (
          <div className="pt-12 pb-14 text-center sm:pt-20 sm:pb-16">
            <h1 className="text-4xl font-semibold tracking-[-0.035em] text-balance sm:text-5xl">{title}</h1>
            {description && (
              <p className="mx-auto mt-4 max-w-md text-pretty text-muted-foreground">{description}</p>
            )}
          </div>
        )}
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}
