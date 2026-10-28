"use client"

import { Fragment, useLayoutEffect, useRef } from "react"
import gsap from "gsap"

// The name renders still; each letter hops when it's hovered, clicked, or
// tapped. Transform-only and nothing loops, so the page stays idle otherwise.
export function AnimatedName({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return

    const letters = root.querySelectorAll<HTMLSpanElement>("[data-letter]")
    const mm = gsap.matchMedia()

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const hop = (event: Event) => {
        gsap.fromTo(
          event.currentTarget as HTMLElement,
          { y: 0, rotation: 0 },
          {
            keyframes: [
              { y: -14, rotation: gsap.utils.random(-12, 12), duration: 0.18, ease: "power2.out" },
              { y: 0, rotation: 0, duration: 0.45, ease: "bounce.out" },
            ],
            overwrite: "auto",
          }
        )
      }

      // pointerdown covers mouse clicks and reacts the instant a finger touches.
      const events = ["pointerenter", "pointerdown"] as const
      letters.forEach((letter) => events.forEach((type) => letter.addEventListener(type, hop)))
      return () =>
        letters.forEach((letter) => events.forEach((type) => letter.removeEventListener(type, hop)))
    })

    return () => mm.revert()
  }, [])

  return (
    <h1 ref={ref} className="display-heading" aria-label={text}>
      {text.split(" ").map((word, w) => (
        <Fragment key={w}>
          {w > 0 && " "}
          <span aria-hidden="true" className="inline-block whitespace-nowrap">
            {Array.from(word).map((char, i) => (
              <span key={i} data-letter className="inline-block cursor-pointer touch-manipulation select-none">
                {char}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </h1>
  )
}
