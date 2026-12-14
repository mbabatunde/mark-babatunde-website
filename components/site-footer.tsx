import { BrandIcon } from "@/components/brand-icon"
import { ShortcutsButton } from "@/components/shortcuts-button"
import { COLUMN } from "@/lib/layout"
import { SOCIAL_LINKS } from "@/lib/social"
import { cn } from "@/lib/utils"

// The bottom padding leaves room for the floating Ask Mark button. A snug
// footer drops most of it on wide screens, where the column starts clear of
// the button, and on phones and tablets is just the social links, level with
// the button.
export function SiteFooter({ snug = false }: { snug?: boolean }) {
  return (
    <footer className={`${COLUMN} text-sm text-muted-foreground`}>
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-border pt-8 pb-24",
          snug && "justify-end border-transparent pt-3 lg:border-border pb-[max(env(safe-area-inset-bottom),1rem)] sm:pb-6 lg:justify-between lg:pt-4 lg:pb-24 xl:pb-5 short:pt-3 short:xl:pb-4"
        )}
      >
      <span className={cn("flex items-center gap-4", snug && "hidden lg:flex")}>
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
