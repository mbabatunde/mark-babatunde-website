import { Glyph } from "@/components/glyph"
import { COLUMN } from "@/lib/layout"
import { SHAPES } from "@/lib/nav"
import { SiteFooter } from "./site-footer"
import { SiteHeader } from "./site-header"

interface PageWrapperProps {
  /** The page title. Omit when the page draws its own top. */
  title?: string
  description?: React.ReactNode
  children: React.ReactNode
}

export function PageWrapper({ title, description, children }: PageWrapperProps) {
  const shape = title ? SHAPES[title] : undefined
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main id="content" tabIndex={-1} className={`${COLUMN} flex-1 scroll-mt-4 pb-24 outline-none sm:pb-32`}>
        {title && (
          <div data-glyph-host className="pt-12 pb-14 sm:pt-20 sm:pb-20">
            {shape && <Glyph shape={shape} className="mb-6 size-11" />}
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
