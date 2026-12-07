import { SiteFooter } from "./site-footer"

// One narrow column on every page. The navigation lives in the root layout
// so it stays put while pages cross-fade beneath it.
export function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col overflow-x-clip">
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}
