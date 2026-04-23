import { Navigation, MobileNav } from "./navigation"

export function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navigation />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 pb-20 sm:pb-8">
        {children}
      </main>
      <MobileNav />
    </div>
  )
}
