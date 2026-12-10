"use client"

import dynamic from "next/dynamic"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { useTheme } from "next-themes"

// three.js only loads in the browser, and only on pages that show the scene.
const GyroscopeScene = dynamic(() => import("./gyroscope-scene"), { ssr: false })

const REDUCED = "(prefers-reduced-motion: reduce)"

function subscribe(onChange: () => void) {
  const query = matchMedia(REDUCED)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

export function Gyroscope({ className }: { className?: string }) {
  const { resolvedTheme } = useTheme()
  const still = useSyncExternalStore(subscribe, () => matchMedia(REDUCED).matches, () => false)
  const ref = useRef<HTMLDivElement>(null)
  // Stops drawing frames while scrolled out of view.
  const [onScreen, setOnScreen] = useState(true)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const dark = resolvedTheme === "dark"
  return (
    <div ref={ref} className={className}>
      <GyroscopeScene
        active={onScreen}
        still={still}
        color={dark ? "#e8e8e6" : "#1a1a19"}
        core={dark ? "#ff6a3d" : "#ff5a26"}
      />
    </div>
  )
}
