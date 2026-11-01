"use client"

import { useLayoutEffect, useRef } from "react"
import gsap from "gsap"

// Set after the first page has revealed; later client navigations rely on
// the page transition instead of replaying the entrance.
let hasRevealed = false

// Fades each direct child up once on load, then leaves the page untouched.
export function Reveal({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root || hasRevealed) return
    hasRevealed = true

    const mm = gsap.matchMedia()
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.children, {
        y: 18,
        autoAlpha: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.08,
        delay: 0.1,
        clearProps: "transform,visibility",
      })
    })

    return () => mm.revert()
  }, [])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
