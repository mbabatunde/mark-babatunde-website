"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Kbd } from "@/components/ui/kbd"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { SECTION_SHORTCUTS, parentPath } from "@/lib/shortcuts"
import { cn } from "@/lib/utils"

/**
 * A round back arrow. It always goes up a level, never through history: a
 * section goes home, and a post goes to its section. The [ key does the same.
 * With showLabel it becomes a pill that names where it goes, e.g. "← Music".
 */
export function BackLink({ className, showLabel = false }: { className?: string; showLabel?: boolean }) {
  const href = parentPath(usePathname())
  const label = href === "/" ? "Home" : (SECTION_SHORTCUTS.find((link) => link.href === href)?.label ?? "Back")
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={href}
          aria-keyshortcuts="["
          className={cn(
            "press shrink-0 items-center rounded-full border border-border bg-card text-muted-foreground hover:border-input hover:bg-secondary hover:text-foreground active:bg-secondary",
            showLabel
              ? "inline-flex h-10 gap-2 pr-4 pl-3 text-sm pointer-coarse:h-11"
              : "grid size-10 place-items-center pointer-coarse:size-11",
            className
          )}
        >
          <ArrowLeft className="nudge-back size-4" strokeWidth={1.75} aria-hidden="true" />
          {showLabel ? (
            <span>
              <span className="sr-only">Back to </span>
              {label}
            </span>
          ) : (
            <span className="sr-only">Back to {label}</span>
          )}
        </Link>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>
        {label} <Kbd className="ml-1">[</Kbd>
      </TooltipContent>
    </Tooltip>
  )
}
