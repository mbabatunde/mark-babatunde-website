import { BrandIcon } from "@/components/brand-icon"
import { CurrentYear } from "@/components/current-year"
import { ShortcutsButton } from "@/components/shortcuts-button"
import { COLUMN } from "@/lib/layout"
import { SOCIAL_LINKS } from "@/lib/social"

// One footer for every page. Until the column clears the floating Ask Mark
// button (xl), everything sits on the right, level with the button, so the
// button never covers it and no extra space is needed below the page.
export function SiteFooter() {
  return (
    <footer className={`${COLUMN} text-sm text-muted-foreground`}>
      <div className="flex items-center justify-end gap-x-4 gap-y-1 max-[359px]:flex-col max-[359px]:items-end border-t border-border pt-3 pb-[max(env(safe-area-inset-bottom),1rem)] sm:pb-6 xl:justify-between xl:pt-4 xl:pb-5 short:pt-3 short:xl:pb-4">
        <span className="flex items-center gap-4">
          <span>
            &copy; <CurrentYear built={new Date().getFullYear()} />
            <span className="max-sm:hidden"> Mark Babatunde</span>
          </span>
          {/* No room beside Ask Mark in a narrow window; ? still opens the list. */}
          <span className="max-sm:hidden">
            <ShortcutsButton />
          </span>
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
