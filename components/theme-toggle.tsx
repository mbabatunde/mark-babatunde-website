"use client"

import { useEffect } from "react"
import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()

  // The browser bar takes its colour from theme-color, which only follows the
  // system scheme. When a visitor picks a theme here, match it to the page.
  useEffect(() => {
    if (!resolvedTheme) return
    // Same values as the viewport themeColor in app/layout.tsx.
    const color = resolvedTheme === "dark" ? "#0e0e0e" : "#f7f7f5"
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
      meta.content = color
    }
  }, [resolvedTheme])

  // The theme and its icon switch at once, with no animation.
  function toggle() {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }

  const label = resolvedTheme === "dark" ? "Light mode" : "Dark mode"
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={toggle}
          className={cn(
            "relative grid size-9 shrink-0 place-items-center rounded-sm text-muted-foreground pointer-coarse:size-11 hover:bg-secondary hover:text-foreground active:bg-secondary",
            className
          )}
        >
          <Sun className="col-start-1 row-start-1 size-4 dark:hidden" strokeWidth={1.75} aria-hidden="true" />
          <Moon className="col-start-1 row-start-1 hidden size-4 dark:block" strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">Toggle theme</span>
        </button>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>{label}</TooltipContent>
    </Tooltip>
  )
}
