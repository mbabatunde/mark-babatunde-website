"use client"

import dynamic from "next/dynamic"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import type { GlyphShape } from "./glyph-scene"

export type { GlyphShape }

// three.js loads in the browser only, after the page is up.
const GlyphScene = dynamic(() => import("./glyph-scene"), { ssr: false })

const REDUCED = "(prefers-reduced-motion: reduce)"
function subscribe(onChange: () => void) {
  const query = matchMedia(REDUCED)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

const COLORS = {
  light: { body: "#ecece8", line: "#151514", accent: "#ff5a26" },
  dark: { body: "#3a3a38", line: "#eeeeec", accent: "#ff6a3d" },
}

/**
 * A tiny 3D solid. It idles slowly, and spins up while the nearest element
 * marked `data-glyph-host` is hovered or holds focus.
 */
export function Glyph({ shape, className }: { shape: GlyphShape; className?: string }) {
  const { resolvedTheme } = useTheme()
  const still = useSyncExternalStore(subscribe, () => matchMedia(REDUCED).matches, () => false)
  const ref = useRef<HTMLSpanElement>(null)
  const [onScreen, setOnScreen] = useState(false)
  const [seen, setSeen] = useState(false)
  const [hot, setHot] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => {
        setOnScreen(entry.isIntersecting)
        if (entry.isIntersecting) setSeen(true)
      }, { rootMargin: "100px" })
    observer.observe(node)

    const host = node.closest<HTMLElement>("[data-glyph-host]")
    if (!host) return () => observer.disconnect()
    const on = () => setHot(true)
    const off = () => setHot(false)
    const blur = (event: FocusEvent) => {
      if (!host.contains(event.relatedTarget as Node | null)) off()
    }
    host.addEventListener("pointerenter", on)
    host.addEventListener("pointerleave", off)
    host.addEventListener("focusin", on)
    host.addEventListener("focusout", blur)
    return () => {
      observer.disconnect()
      host.removeEventListener("pointerenter", on)
      host.removeEventListener("pointerleave", off)
      host.removeEventListener("focusin", on)
      host.removeEventListener("focusout", blur)
    }
  }, [])

  return (
    <span ref={ref} aria-hidden="true" className={cn("relative inline-block shrink-0", className)}>
      {/* Mount once it first nears the screen; afterwards it only pauses. */}
      {seen && (
        <span className="absolute inset-0 animate-in fade-in-0 duration-500">
          <GlyphScene
            shape={shape}
            hot={hot}
            still={still}
            active={onScreen}
            colors={resolvedTheme === "dark" ? COLORS.dark : COLORS.light}
          />
        </span>
      )}
    </span>
  )
}
