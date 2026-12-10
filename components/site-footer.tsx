export function SiteFooter() {
  return (
    <footer className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-8 text-sm text-muted-foreground sm:px-8">
      <span>&copy; {new Date().getFullYear()} Mark Babatunde</span>
      <span>Atlanta, GA</span>
    </footer>
  )
}
