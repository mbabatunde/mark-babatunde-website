"use client"

import { useEffect, useRef } from "react"
import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { switchTheme } from "@/lib/theme-switch"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()

  // The browser bar takes its colour from theme-color, which only follows the
  // system scheme. When a visitor picks a theme here, match it to the page.
  useEffect(() => {
    if (!resolvedTheme) return
    // Same values as the viewport themeColor in app/layout.tsx.
    const color = resolvedTheme === "dark" ? "#13110e" : "#f8f5ef"
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
      meta.content = color
    }
  }, [resolvedTheme])

  const sun = useRef<SVGSVGElement>(null)
  const moon = useRef<SVGSVGElement>(null)

  // The page cross-fades to the other theme, and the icon that appears turns
  // a few degrees into place: small, quick, and skipped for reduced motion.
  function toggle() {
    const toDark = resolvedTheme !== "dark"
    switchTheme(toDark ? "dark" : "light", setTheme)
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const icon = toDark ? moon.current : sun.current
    icon?.animate(
      [
        { transform: `rotate(${toDark ? -40 : 40}deg)`, opacity: 0.3 },
        { transform: "rotate(0)", opacity: 1 },
      ],
      { duration: 320, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
    )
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
          <Sun ref={sun} className="col-start-1 row-start-1 size-4 dark:hidden" strokeWidth={1.75} aria-hidden="true" />
          <Moon ref={moon} className="col-start-1 row-start-1 hidden size-4 dark:block" strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">Toggle theme</span>
        </button>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>{label}</TooltipContent>
    </Tooltip>
  )
}
