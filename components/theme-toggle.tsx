"use client"

import { useEffect, useRef } from "react"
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

  const sun = useRef<SVGSVGElement>(null)
  const moon = useRef<SVGSVGElement>(null)

  function toggle() {
    const toDark = resolvedTheme !== "dark"
    setTheme(toDark ? "dark" : "light")
    // transitions.dev's icon swap. disableTransitionOnChange switches CSS
    // transitions off while the theme changes, so this runs as Web Animations.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const hidden = { opacity: 0, filter: "blur(2px)", scale: "0.25" }
    const shown = { opacity: 1, filter: "blur(0)", scale: "1" }
    const timing = { duration: 250, easing: "ease-in-out" }
    const [entering, leaving] = toDark ? [moon.current, sun.current] : [sun.current, moon.current]
    entering?.animate([hidden, shown], timing)
    leaving?.animate([shown, hidden], timing)
  }

  const label = resolvedTheme === "dark" ? "Light mode" : "Dark mode"
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={toggle}
          className={cn(
            "press group relative grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground pointer-coarse:size-11 hover:bg-secondary hover:text-foreground active:bg-secondary",
            className
          )}
        >
          <Sun ref={sun} className="col-start-1 row-start-1 size-4 transition-[rotate] duration-300 motion-safe:group-hover:rotate-45 dark:scale-25 dark:opacity-0" strokeWidth={1.75} aria-hidden="true" />
          <Moon ref={moon} className="col-start-1 row-start-1 size-4 scale-25 opacity-0 transition-[rotate] duration-300 dark:scale-100 dark:opacity-100 dark:motion-safe:group-hover:-rotate-12" strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">Toggle theme</span>
        </button>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>{label}</TooltipContent>
    </Tooltip>
  )
}
