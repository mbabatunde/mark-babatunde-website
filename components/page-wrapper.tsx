import { Navigation } from "./navigation"
import { SiteFooter } from "./site-footer"

export function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <Navigation />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-12 sm:px-8 sm:py-16 lg:max-w-5xl lg:px-10">
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}
