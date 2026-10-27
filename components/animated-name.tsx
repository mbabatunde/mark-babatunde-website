"use client"

import { Fragment, useLayoutEffect, useRef } from "react"
import gsap from "gsap"

// Transform-only, one-shot animations: nothing loops, so the page goes idle
// as soon as the entrance finishes.
export function AnimatedName({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return

    const letters = root.querySelectorAll<HTMLSpanElement>("[data-letter]")
    const mm = gsap.matchMedia()

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(letters, {
        yPercent: -120,
        rotation: () => gsap.utils.random(-25, 25),
        autoAlpha: 0,
        duration: 0.8,
        ease: "bounce.out",
        stagger: { each: 0.05, from: "random" },
      })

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

      letters.forEach((letter) => letter.addEventListener("pointerenter", hop))
      return () =>
        letters.forEach((letter) => letter.removeEventListener("pointerenter", hop))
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
              <span key={i} data-letter className="inline-block cursor-default">
                {char}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </h1>
  )
}
