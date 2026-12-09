export function SiteFooter() {
  return (
    <footer className="flex items-center justify-between gap-4 border-t border-border pt-3 pb-10 text-muted-foreground">
      <span>&copy; {new Date().getFullYear()}</span>
      <span>Atlanta, GA</span>
    </footer>
  )
}
