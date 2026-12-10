import { BrandIcon } from "@/components/brand-icons"
import { SOCIAL_LINKS } from "@/lib/social"

export function SiteFooter() {
  return (
    <footer className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-8 text-sm text-muted-foreground sm:px-8">
      <span>&copy; {new Date().getFullYear()} Mark Babatunde &middot; Atlanta, GA</span>
      <ul className="-mr-2 flex items-center">
        {SOCIAL_LINKS.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.label}
              className="grid size-9 place-items-center rounded-full transition-colors hover:bg-secondary hover:text-foreground"
            >
              <BrandIcon brand={link.brand} />
            </a>
          </li>
        ))}
      </ul>
    </footer>
  )
}
