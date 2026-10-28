"use client"

import { useLayoutEffect, useRef } from "react"
import gsap from "gsap"

const WIDTH = 600
const HEIGHT = 80
const MID = HEIGHT / 2
// Few enough points that the straight segments between them read as sharp,
// angular peaks rather than a smooth curve.
const POINTS = 48
const AMPLITUDE = 30
const PULSE_LIFETIME = 2.2

// Three sines at different frequencies and speeds give an irregular,
// natural-looking wave; the envelope tapers it to flat at both ends.
const LAYERS = [
  { cycles: 5, speed: 2.2, weight: 0.55 },
  { cycles: 9, speed: -3.1, weight: 0.3 },
  { cycles: 2.5, speed: 1.4, weight: 0.25 },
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
    const distance = Math.abs(t - x)
    const front = distance - age * 0.45
    const ring = Math.exp(-(front * front) / 0.006)
    y += strength * Math.exp(-age * 2) * ring * Math.cos(front * 40)
  }
  return y
}

function wavePath(time: number, amplitude: number, phase = 0, pulses: Pulse[] = []) {
  let d = ""
  for (let i = 0; i <= POINTS; i++) {
    const t = i / POINTS
    const envelope = Math.sin(Math.PI * t) ** 1.5
    let y = 0
    for (const { cycles, speed, weight } of LAYERS) {
      y += weight * Math.sin(Math.PI * 2 * cycles * t - speed * time + phase)
    }
    y += pulseOffset(t, time, pulses)
    d += `${i === 0 ? "M" : "L"}${(t * WIDTH).toFixed(1)} ${(MID + y * envelope * amplitude).toFixed(2)}`
  }
  return d
}

export function Waveform() {
  const ref = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return

    const svg = root.querySelector("svg")!
    const [echo, main] = Array.from(svg.querySelectorAll("path"))
    const mm = gsap.matchMedia()

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const state = { amplitude: 0 }
      gsap.to(state, { amplitude: AMPLITUDE, duration: 1.4, ease: "power2.out", delay: 0.2 })

      let pulses: Pulse[] = []
      const tick = (time: number) => {
        pulses = pulses.filter((pulse) => time - pulse.start <= PULSE_LIFETIME)
        main.setAttribute("d", wavePath(time, state.amplitude, 0, pulses))
        // The echo trails slightly behind for a sense of depth.
        echo.setAttribute("d", wavePath(time - 0.08, state.amplitude * 0.7, 1.3, pulses))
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
        className="block h-9 w-full overflow-visible"
      >
        <path
          d={wavePath(0, AMPLITUDE * 0.7, 1.3)}
          fill="none"
          stroke="var(--muted-foreground)"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="miter"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={wavePath(0, AMPLITUDE)}
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="miter"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </button>
  )
}
