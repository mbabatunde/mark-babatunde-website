"use client"

import { useLayoutEffect, useRef } from "react"
import gsap from "gsap"

const COLS = 16
const ROWS = 5
const GAP = 36
const WIDTH = COLS * GAP
const HEIGHT = ROWS * GAP

const DOTS = Array.from({ length: COLS * ROWS }, (_, i) => ({
  cx: (i % COLS) * GAP + GAP / 2,
  cy: Math.floor(i / COLS) * GAP + GAP / 2,
}))

export function RippleGrid() {
  const ref = useRef<SVGSVGElement>(null)

  useLayoutEffect(() => {
    const svg = ref.current
    if (!svg) return

    const dots = gsap.utils.toArray<SVGGElement>(svg.querySelectorAll("[data-dot]"))
    const grid: [number, number] = [ROWS, COLS]
    const mm = gsap.matchMedia()

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(dots, {
        scale: 0,
        transformOrigin: "50% 50%",
        duration: 0.8,
        ease: "back.out(2)",
        stagger: { grid, from: "center", amount: 1 },
      })

      // A slow "breathing" wave rolling out from the center. Each dot only
      // changes scale and opacity, so the browser has very little to do.
      const breathe = gsap.to(dots, {
        scale: 1.8,
        opacity: 0.9,
        transformOrigin: "50% 50%",
        duration: 2.4,
        ease: "sine.inOut",
        delay: 1.9,
        stagger: { grid, from: "center", each: 0.18, repeat: -1, yoyo: true },
      })

      let rippling = false
      const ripple = (index: number) => {
        if (rippling) return
        rippling = true
        gsap.to(dots, {
          keyframes: { y: [0, -9, 0], ease: "sine.inOut" },
          duration: 0.9,
          stagger: { grid, from: index, amount: 0.7 },
          onComplete: () => {
            rippling = false
          },
        })
      }
      const onEnter = (event: Event) =>
        ripple(dots.indexOf(event.currentTarget as SVGGElement))
      dots.forEach((dot) => dot.addEventListener("pointerenter", onEnter))

      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) breathe.resume()
        else breathe.pause()
      })
      observer.observe(svg)

      return () => {
        observer.disconnect()
        dots.forEach((dot) => dot.removeEventListener("pointerenter", onEnter))
      }
    })

    return () => mm.revert()
  }, [])

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      aria-hidden="true"
      className="h-auto w-full text-muted-foreground"
    >
      {DOTS.map(({ cx, cy }, i) => (
        <g key={i} data-dot opacity="0.35">
          {/* Larger invisible hit area so the ripple is easy to trigger. */}
          <circle cx={cx} cy={cy} r={GAP / 2} fill="transparent" />
          <circle cx={cx} cy={cy} r="3" fill="currentColor" />
        </g>
      ))}
    </svg>
  )
}
