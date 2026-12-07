export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-2xl px-5 pb-10 sm:px-8">
      <div className="flex items-center justify-between gap-4 border-t border-border pt-5 font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-muted-foreground">
        <span>&copy; {new Date().getFullYear()} Mark Babatunde</span>
        <span>Atlanta, GA</span>
      </div>
    </footer>
  )
}
