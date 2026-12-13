"use client"

import { Keyboard } from "lucide-react"
import { openShortcuts } from "@/components/keyboard-shortcuts"

// Only shown with a mouse or trackpad: on a touch screen there are no keys to press.
export function ShortcutsButton() {
  return (
    <button
      type="button"
      onClick={openShortcuts}
      aria-keyshortcuts="Shift+?"
      className="press -mx-2 hidden items-center gap-1.5 rounded-full px-2 py-1 hover:bg-secondary hover:text-foreground pointer-fine:inline-flex"
    >
      <Keyboard className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
      Shortcuts
    </button>
  )
}
