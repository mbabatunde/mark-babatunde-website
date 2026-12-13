import { BrandIcon } from "@/components/brand-icons"
import { ShortcutsButton } from "@/components/shortcuts-button"
import { COLUMN } from "@/lib/layout"
import { SOCIAL_LINKS } from "@/lib/social"

export function SiteFooter() {
  return (
    <footer className={`${COLUMN} text-sm text-muted-foreground`}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-border pt-8 pb-24">
      <span className="flex items-center gap-4">
        <span>&copy; {new Date().getFullYear()} Mark Babatunde &middot; Atlanta, GA</span>
        <ShortcutsButton />
      </span>
      <ul className="-mr-2 flex items-center">
        {SOCIAL_LINKS.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.label}
              className="press grid size-9 place-items-center rounded-full pointer-coarse:size-11 hover:bg-secondary hover:text-foreground active:bg-secondary"
            >
              <BrandIcon brand={link.brand} />
            </a>
          </li>
        ))}
      </ul>
      </div>
    </footer>
  )
}
