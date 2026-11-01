"use client"

import { useLayoutEffect, useRef } from "react"
import gsap from "gsap"

const WIDTH = 600
const HEIGHT = 80
const MID = HEIGHT / 2
// Enough points that the line reads as a smooth curve.
const POINTS = 120
const AMPLITUDE = 26
const PULSE_LIFETIME = 2.2

// A standing sine wave, like a plucked string: both ends are pinned, the
// zero crossings stay put, and the peaks rise and fall in place.
const CYCLES = 2.5
const SPEED = 2.4 // radians per second of the up-and-down swing
const MAX_Y = 1.5 // keeps the line inside its box, even mid-ripple

// Red, green, and blue copies drawn beneath the main line, each a little
// further behind in the swing.
const CHANNELS = [
  { color: "hsl(353 100% 62%)", lag: 0.07, scale: 1.08 },
  { color: "hsl(145 74% 53%)", lag: 0.14, scale: 1.0 },
  { color: "hsl(219 100% 62%)", lag: 0.21, scale: 0.92 },
]

// A click or tap sends a ripple outward from where it landed.
interface Pulse {
  x: number // 0-1 across the wave
  strength: number // signed: negative kicks up first (SVG y points down)
  start: number // ticker time it was created
}

function pulseOffset(t: number, time: number, pulses: Pulse[]) {
  let y = 0
  for (const { x, strength, start } of pulses) {
    const age = time - start
    if (age < 0 || age > PULSE_LIFETIME) continue
    // A softened |t - x| so the ripple has no sharp kink at its origin.
    const distance = Math.sqrt((t - x) ** 2 + 0.0004)
    const front = distance - age * 0.45
    const ring = Math.exp(-(front * front) / 0.01)
    y += strength * Math.exp(-age * 2) * ring * Math.cos(front * 24)
  }
  return y
}

function wavePath(time: number, amplitude: number, pulses: Pulse[] = []) {
  const swing = Math.cos(SPEED * time)
  let d = ""
  for (let i = 0; i <= POINTS; i++) {
    const t = i / POINTS
    // Ripples fade out toward the edges so the pinned ends never lift.
    const edge = Math.sqrt(Math.sin(Math.PI * t))
    const y = gsap.utils.clamp(
      -MAX_Y,
      MAX_Y,
      Math.sin(Math.PI * 2 * CYCLES * t) * swing + pulseOffset(t, time, pulses) * edge
    )
    d += `${i === 0 ? "M" : "L"}${(t * WIDTH).toFixed(1)} ${(MID + y * amplitude).toFixed(2)}`
  }
  return d
}

export function Waveform() {
  const ref = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return

    const svg = root.querySelector("svg")!
    const channels = Array.from(svg.querySelectorAll<SVGPathElement>("[data-channel]"))
    const main = svg.querySelector<SVGPathElement>("[data-main]")!
    const mm = gsap.matchMedia()

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const state = { amplitude: 0 }
      gsap.to(state, { amplitude: AMPLITUDE, duration: 1.4, ease: "power2.out", delay: 0.2 })

      let pulses: Pulse[] = []
      const tick = (time: number) => {
        pulses = pulses.filter((pulse) => time - pulse.start <= PULSE_LIFETIME)
        main.setAttribute("d", wavePath(time, state.amplitude, pulses))
        // Each color channel trails a little further behind in the swing,
        // fanning out like an RGB split at the peaks.
        CHANNELS.forEach(({ lag, scale }, i) => {
          channels[i].setAttribute("d", wavePath(time - lag, state.amplitude * scale, pulses))
        })
      }

      // Where the click lands sets the ripple's origin; how far above or
      // below the center line sets its strength and direction.
      const onClick = (event: MouseEvent) => {
        const rect = svg.getBoundingClientRect()
        const fromKeyboard = event.detail === 0
        const x = fromKeyboard ? 0.5 : gsap.utils.clamp(0.05, 0.95, (event.clientX - rect.left) / rect.width)
        const offset = fromKeyboard ? -1 : ((event.clientY - rect.top) / rect.height - 0.5) * -2
        // SVG y grows downward, so a click above the line needs a negative push.
        const strength = gsap.utils.clamp(1.5, 2.5, 1.5 + Math.abs(offset)) * (offset > 0 ? -1 : 1)
        pulses.push({ x, strength, start: gsap.ticker.time })
      }
      root.addEventListener("click", onClick)

      let running = false
      const setRunning = (visible: boolean) => {
        if (visible === running) return
        running = visible
        if (visible) gsap.ticker.add(tick)
        else gsap.ticker.remove(tick)
      }
      setRunning(true)
      const observer = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting))
      observer.observe(root)

      return () => {
        observer.disconnect()
        gsap.ticker.remove(tick)
        root.removeEventListener("click", onClick)
      }
    })

    return () => mm.revert()
  }, [])

  return (
    <button
      ref={ref}
      type="button"
      aria-label="Animated waveform. Press to send a ripple through it."
      className="mb-14 block w-full max-w-xl cursor-pointer touch-manipulation rounded-md py-3 sm:mb-19"
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="block h-20 w-full overflow-visible"
      >
        {/* Additive blending on dark (overlaps turn white), subtractive on light. */}
        <g className="mix-blend-multiply dark:mix-blend-screen">
          {CHANNELS.map(({ color, lag, scale }) => (
            <path
              key={color}
              data-channel
              d={wavePath(-lag, AMPLITUDE * scale)}
              fill="none"
              stroke={color}
              strokeOpacity="0.85"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
        <path
          data-main
          d={wavePath(0, AMPLITUDE)}
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </button>
  )
}
