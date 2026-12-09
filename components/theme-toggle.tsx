"use client"

import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={cn(
        "relative grid size-9 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        className
      )}
    >
      <Sun className="size-4 transition-transform dark:scale-0" strokeWidth={1.5} aria-hidden="true" />
      <Moon className="absolute size-4 scale-0 transition-transform dark:scale-100" strokeWidth={1.5} aria-hidden="true" />
      <span className="sr-only">Toggle theme</span>
    </button>
  )
}
