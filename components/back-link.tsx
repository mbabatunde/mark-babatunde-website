"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { goBack } from "@/components/keyboard-shortcuts"
import { Kbd } from "@/components/ui/kbd"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { parentPath } from "@/lib/shortcuts"
import { cn } from "@/lib/utils"

/**
 * A back arrow for a page's title. It goes to the previous page when that page
 * is on this site, and up a level otherwise (a section goes home), so it never
 * leaves the site. As a plain link to that parent it still works before the
 * page has loaded, and in a new tab.
 */
export function BackLink({ className }: { className?: string }) {
  const pathname = usePathname()
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={parentPath(pathname)}
          aria-keyshortcuts="["
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
            event.preventDefault()
            goBack()
          }}
          className={cn(
            "press grid size-10 shrink-0 place-items-center rounded-full border border-border bg-card text-muted-foreground hover:border-input hover:bg-secondary hover:text-foreground active:bg-secondary pointer-coarse:size-11",
            className
          )}
        >
          <ArrowLeft className="nudge-back size-4" strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">Back</span>
        </Link>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>
        Back <Kbd className="ml-1">[</Kbd>
      </TooltipContent>
    </Tooltip>
  )
}
