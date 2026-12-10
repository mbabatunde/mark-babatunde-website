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
    const color = resolvedTheme === "dark" ? "#13100c" : "#fcf4e7"
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
      meta.content = color
    }
  }, [resolvedTheme])

  const label = resolvedTheme === "dark" ? "Light mode" : "Dark mode"
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className={cn(
            "press group relative grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground pointer-coarse:size-11 hover:bg-secondary hover:text-foreground active:bg-secondary",
            className
          )}
        >
          <Sun className="size-4 transition-transform duration-300 motion-safe:group-hover:rotate-45 dark:scale-0 dark:-rotate-90" strokeWidth={1.75} aria-hidden="true" />
          <Moon className="absolute size-4 scale-0 rotate-90 transition-transform duration-300 dark:scale-100 dark:rotate-0 dark:motion-safe:group-hover:-rotate-12" strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">Toggle theme</span>
        </button>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>{label}</TooltipContent>
    </Tooltip>
  )
}
