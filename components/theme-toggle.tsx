"use client"

import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"

// A small half-filled disc: the filled side flips with the theme.
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={cn(
        "-mr-1.5 grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground",
        className
      )}
    >
      <svg viewBox="0 0 16 16" className="size-3.5 transition-transform duration-300 dark:rotate-180" aria-hidden="true">
        <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
        <path d="M8 1.5a6.5 6.5 0 0 1 0 13z" fill="currentColor" />
      </svg>
      <span className="sr-only">Toggle theme</span>
    </button>
  )
}
