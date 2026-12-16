import { SECTION_SHORTCUTS } from "@/lib/shortcuts"
import { cn } from "@/lib/utils"

/**
 * The keys that open a section, shown beside its name (G then a letter).
 * Hidden on touch screens, where there are no keys to press.
 */
export function SectionKeys({ href, className, pinned }: { href: string; className?: string; pinned?: boolean }) {
  const section = SECTION_SHORTCUTS.find((link) => link.href === href)
  if (!section) return null
  const key =
    "inline-grid h-6 min-w-6 place-items-center rounded-[3px] border border-border bg-background px-1.5 text-2xs font-medium leading-none text-muted-foreground shadow-key"
  return (
    <span aria-hidden="true" data-pinned={pinned || undefined} className={cn("hidden items-center gap-1 pointer-fine:inline-flex", className)}>
      <kbd className={key}>G</kbd>
      <span className="text-2xs text-muted-foreground">then</span>
      <kbd className={key}>{section.key.toUpperCase()}</kbd>
    </span>
  )
}
