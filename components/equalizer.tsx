"use client"

import { useLayoutEffect, useRef } from "react"
import gsap from "gsap"

const BARS = 4

// A tiny "now playing" equalizer. Bars only change scaleY, each bounce picks
// a fresh random height, and the loop pauses whenever it's off-screen.
export function Equalizer({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return

    const bars = root.querySelectorAll<HTMLSpanElement>("[data-bar]")
    const mm = gsap.matchMedia()

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const bounce = gsap.to(bars, {
        scaleY: () => gsap.utils.random(0.2, 1),
        duration: () => gsap.utils.random(0.25, 0.45),
        ease: "sine.inOut",
        repeat: -1,
        repeatRefresh: true,
        stagger: { each: 0.08, from: "random" },
      })

      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) bounce.resume()
        else bounce.pause()
      })
      observer.observe(root)

      return () => observer.disconnect()
    })

    return () => mm.revert()
  }, [])

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`inline-flex h-3 items-end gap-[2px] ${className ?? ""}`}
    >
      {Array.from({ length: BARS }, (_, i) => (
        <span
          key={i}
          data-bar
          className="block h-full w-[2px] origin-bottom rounded-full bg-current"
          style={{ transform: `scaleY(${[0.5, 0.9, 0.35, 0.7][i]})` }}
        />
      ))}
    </span>
  )
}
