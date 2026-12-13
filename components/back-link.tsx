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
 */
export function BackLink({ className }: { className?: string }) {
  const href = parentPath(usePathname())
  const label = href === "/" ? "Home" : (SECTION_SHORTCUTS.find((link) => link.href === href)?.label ?? "Back")
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={href}
          aria-keyshortcuts="["
          className={cn(
            "press grid size-10 shrink-0 place-items-center rounded-full border border-border bg-card text-muted-foreground hover:border-input hover:bg-secondary hover:text-foreground active:bg-secondary pointer-coarse:size-11",
            className
          )}
        >
          <ArrowLeft className="nudge-back size-4" strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">Back to {label}</span>
        </Link>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>
        {label} <Kbd className="ml-1">[</Kbd>
      </TooltipContent>
    </Tooltip>
  )
}
