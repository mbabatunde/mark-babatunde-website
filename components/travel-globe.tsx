"use client"

import { useEffect, useRef, useState } from "react"
import { GLOBE_DOTS } from "@/lib/globe-dots"
import { PLACES } from "@/lib/travel"

type Vec = [number, number, number]

const RAD = Math.PI / 180
/** A pause on the ground at each stop, then a flight that takes longer the farther it goes. */
const GROUND_MS = 900
const flightMs = (angle: number) => 1400 + angle * 2600
/** How far the camera tilts down to look at the route: a little from above, like Stripe's globe. */
const TILT = 10

function toVec(lat: number, lng: number): Vec {
  const φ = lat * RAD
  const λ = lng * RAD
  return [Math.cos(φ) * Math.sin(λ), Math.sin(φ), Math.cos(φ) * Math.cos(λ)]
}

function toLatLng([x, y, z]: Vec) {
  return { lat: Math.asin(Math.max(-1, Math.min(1, y))) / RAD, lng: Math.atan2(x, z) / RAD }
}

/** A point along the great circle from a to b, `t` of the way, lifted above the ground mid-flight. */
function along(a: Vec, b: Vec, angle: number, t: number): Vec {
  const s = Math.sin(angle)
  const k1 = s < 1e-6 ? 1 - t : Math.sin((1 - t) * angle) / s
  const k2 = s < 1e-6 ? t : Math.sin(t * angle) / s
  const lift = 1 + Math.sin(Math.PI * t) * (0.04 + angle * 0.16)
  return [(a[0] * k1 + b[0] * k2) * lift, (a[1] * k1 + b[1] * k2) * lift, (a[2] * k1 + b[2] * k2) * lift]
}

/** Shortest turn from one longitude to another, in degrees. */
const turn = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180

const LEGS = PLACES.map((from, i) => {
  const to = PLACES[(i + 1) % PLACES.length]
  const a = toVec(from.lat, from.lng)
  const b = toVec(to.lat, to.lng)
  const angle = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])))
  // The camera frames each flight from above its middle, so the whole arc is in view.
  const mid = toLatLng(along(a, b, angle, 0.5))
  return { from, to, a, b, angle, mid, ms: flightMs(angle) }
})

function decodeDots(): Float32Array {
  const bytes = Uint8Array.from(atob(GLOBE_DOTS), (c) => c.charCodeAt(0))
  const pairs = new Int16Array(bytes.buffer)
  const out = new Float32Array((pairs.length / 2) * 3)
  for (let i = 0; i < pairs.length / 2; i++) out.set(toVec(pairs[i * 2] / 10, pairs[i * 2 + 1] / 10), i * 3)
  return out
}

/** A small plane pointing right, drawn around its middle. */
const PLANE = "M7 0 L2 -1.1 L-1.5 -6 L-3 -6 L-1 -1.1 L-4.5 -1 L-6 -3 L-7 -3 L-6 0 L-7 3 L-6 3 L-4.5 1 L-1 1.1 L-3 6 L-1.5 6 L2 1.1 Z"

/**
 * A dotted Earth that turns to follow a small plane on its loop between the
 * places in lib/travel.ts. Drag it to look around; it eases back when let go.
 */
export function TravelGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [leg, setLeg] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const dots = decodeDots()
    const plane = new Path2D(PLANE)
    const reduce = matchMedia("(prefers-reduced-motion: reduce)")

    let size = 0
    let dpr = 1
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      size = canvas.clientWidth
      canvas.width = Math.round(size * dpr)
      canvas.height = Math.round(size * dpr)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    // Colours come from the theme: ink for the land, the accent for the route.
    // The canvas's own color and accent-color carry them, already resolved.
    let ink = "#000"
    let accent = "#d2582a"
    let font = "sans-serif"
    const readTheme = () => {
      const style = getComputedStyle(canvas)
      ink = style.color
      accent = style.accentColor
      font = style.fontFamily
    }
    readTheme()
    const themeObserver = new MutationObserver(readTheme)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] })
    const scheme = matchMedia("(prefers-color-scheme: dark)")
    scheme.addEventListener("change", readTheme)

    // Where the camera looks, and how far a drag has pulled it away.
    let camLng = LEGS[0].mid.lng
    let camLat = LEGS[0].mid.lat - TILT
    let dragLng = 0
    let dragLat = 0
    let dragging: { x: number; y: number } | null = null

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      dragging = { x: event.clientX, y: event.clientY }
      canvas.setPointerCapture(event.pointerId)
    }
    const onMove = (event: PointerEvent) => {
      if (!dragging) return
      const perPx = 180 / size
      dragLng -= (event.clientX - dragging.x) * perPx
      dragLat = Math.max(-60, Math.min(60, dragLat + (event.clientY - dragging.y) * perPx))
      dragging = { x: event.clientX, y: event.clientY }
    }
    const onUp = () => (dragging = null)
    canvas.addEventListener("pointerdown", onDown)
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerup", onUp)
    canvas.addEventListener("pointercancel", onUp)

    // The loop's clock: which leg, and how far through its ground pause and flight.
    let legIndex = 0
    let legTime = 0
    let last = performance.now()
    let frame = 0
    let visible = true

    function draw(now: number) {
      const dt = Math.min(now - last, 64)
      last = now
      const still = reduce.matches

      if (!still) {
        legTime += dt
        const current = LEGS[legIndex]
        if (legTime > GROUND_MS + current.ms) {
          legTime = 0
          legIndex = (legIndex + 1) % LEGS.length
          setLeg(legIndex)
        }
      }
      const current = LEGS[legIndex]
      const progress = still ? 1 : Math.max(0, Math.min(1, (legTime - GROUND_MS) / current.ms))
      // Ease in and out of each flight, like a takeoff and a landing.
      const t = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2

      // The camera eases toward the middle of the current flight; a let-go drag eases back to it.
      const ease = 1 - Math.exp(-dt / 700)
      camLng += turn(camLng, current.mid.lng) * ease
      camLat += (current.mid.lat - TILT - camLat) * ease
      if (!dragging) {
        const back = 1 - Math.exp(-dt / 900)
        dragLng -= dragLng * back
        dragLat -= dragLat * back
      }
      const λ0 = (camLng + dragLng) * RAD
      const φ0 = Math.max(-70, Math.min(70, camLat + dragLat)) * RAD
      const sinλ = Math.sin(λ0)
      const cosλ = Math.cos(λ0)
      const sinφ = Math.sin(φ0)
      const cosφ = Math.cos(φ0)

      const w = size * dpr
      const R = w * 0.4
      const c = w / 2
      // Turn a point on (or above) the globe to face the camera: x right, y up, z toward the viewer.
      const project = (x: number, y: number, z: number) => {
        const x1 = x * cosλ - z * sinλ
        const z1 = x * sinλ + z * cosλ
        const y2 = y * cosφ - z1 * sinφ
        const z2 = y * sinφ + z1 * cosφ
        return { sx: c + x1 * R, sy: c - y2 * R, z: z2, outside: x1 * x1 + y2 * y2 > 1 }
      }

      ctx!.clearRect(0, 0, w, w)

      // A soft glow of atmosphere around the edge, and the faint body of the globe.
      // Clear inside the globe (a gradient paints its first colour all the way in), glowing just past the edge.
      const glow = ctx!.createRadialGradient(c, c, 0, c, c, R * 1.22)
      glow.addColorStop(0.8, withAlpha(accent, 0))
      glow.addColorStop(1 / 1.22, withAlpha(accent, 0.18))
      glow.addColorStop(1, withAlpha(accent, 0))
      ctx!.fillStyle = glow
      ctx!.fillRect(0, 0, w, w)
      ctx!.beginPath()
      ctx!.arc(c, c, R, 0, Math.PI * 2)
      ctx!.fillStyle = withAlpha(ink, 0.04)
      ctx!.fill()

      // Land: one dot per point facing us, fading toward the edge so the globe reads as round.
      const dot = Math.max(1, R / 190)
      ctx!.fillStyle = ink
      for (let i = 0; i < dots.length; i += 3) {
        const p = project(dots[i], dots[i + 1], dots[i + 2])
        if (p.z <= 0) continue
        ctx!.globalAlpha = 0.12 + p.z * 0.5
        ctx!.beginPath()
        ctx!.arc(p.sx, p.sy, dot, 0, Math.PI * 2)
        ctx!.fill()
      }
      ctx!.globalAlpha = 1

      // Every route, faint, so the whole loop shows; the current one drawn bright up to the plane.
      const strokeArc = (l: (typeof LEGS)[number], until: number, style: string, width: number) => {
        const steps = Math.max(8, Math.ceil(l.angle * 60 * until))
        ctx!.beginPath()
        let pen = false
        for (let s = 0; s <= steps; s++) {
          const [x, y, z] = along(l.a, l.b, l.angle, (s / steps) * until)
          const p = project(x, y, z)
          if (p.z < 0 && !p.outside) {
            pen = false
            continue
          }
          if (pen) ctx!.lineTo(p.sx, p.sy)
          else ctx!.moveTo(p.sx, p.sy)
          pen = true
        }
        ctx!.strokeStyle = style
        ctx!.lineWidth = width
        ctx!.lineCap = "round"
        ctx!.stroke()
      }
      ctx!.setLineDash([2 * dpr, 4 * dpr])
      for (const l of LEGS) strokeArc(l, 1, withAlpha(accent, 0.35), dpr)
      ctx!.setLineDash([])
      if (t > 0) strokeArc(current, t, accent, 2 * dpr)

      // The stops: a dot and a name, with a ring that pulses at the one the plane is leaving or reaching.
      ctx!.font = `500 ${11 * dpr}px ${font}`
      ctx!.textBaseline = "middle"
      for (const place of PLACES) {
        const [x, y, z] = toVec(place.lat, place.lng)
        const p = project(x, y, z)
        if (p.z <= 0.05) continue
        const fade = Math.min(1, (p.z - 0.05) * 4)
        const active = place === (progress < 0.5 ? current.from : current.to)
        if (active && !still) {
          const pulse = (now % 1600) / 1600
          ctx!.beginPath()
          ctx!.arc(p.sx, p.sy, (3 + pulse * 10) * dpr, 0, Math.PI * 2)
          ctx!.strokeStyle = withAlpha(accent, (1 - pulse) * 0.8 * fade)
          ctx!.lineWidth = 1.5 * dpr
          ctx!.stroke()
        }
        ctx!.beginPath()
        ctx!.arc(p.sx, p.sy, 3 * dpr, 0, Math.PI * 2)
        ctx!.fillStyle = withAlpha(accent, fade)
        ctx!.fill()
        ctx!.fillStyle = withAlpha(ink, 0.85 * fade)
        // Labels sit to the right, or to the left for a stop that crowds its neighbour.
        ctx!.textAlign = place.labelLeft ? "right" : "left"
        ctx!.fillText(place.short, p.sx + (place.labelLeft ? -7 : 7) * dpr, p.sy + (place.labelLeft ? 7 : -7) * dpr)
      }

      // The plane, pointed along its path, a little bigger at the top of its climb.
      if (!still) {
        const head = along(current.a, current.b, current.angle, t)
        const ahead = along(current.a, current.b, current.angle, Math.min(1, t + 0.01))
        const behind = along(current.a, current.b, current.angle, Math.max(0, t - 0.01))
        const p = project(...head)
        const p1 = project(...ahead)
        const p0 = project(...behind)
        if (p.z > 0 || p.outside) {
          const scale = dpr * (1.15 + Math.sin(Math.PI * t) * 0.35)
          ctx!.save()
          ctx!.translate(p.sx, p.sy)
          ctx!.rotate(Math.atan2(p1.sy - p0.sy, p1.sx - p0.sx))
          ctx!.scale(scale, scale)
          ctx!.shadowColor = "rgb(0 0 0 / 0.25)"
          ctx!.shadowBlur = 6 * dpr
          ctx!.shadowOffsetY = 2 * dpr
          ctx!.fillStyle = ink
          ctx!.fill(plane)
          ctx!.restore()
        }
      }

      frame = visible && !document.hidden ? requestAnimationFrame(draw) : 0
    }

    const start = () => {
      if (frame || !visible || document.hidden) return
      last = performance.now()
      frame = requestAnimationFrame(draw)
    }
    // Stop drawing while the globe is off screen or the tab is hidden.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      start()
    })
    io.observe(canvas)
    document.addEventListener("visibilitychange", start)
    start()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      themeObserver.disconnect()
      io.disconnect()
      scheme.removeEventListener("change", readTheme)
      document.removeEventListener("visibilitychange", start)
      canvas.removeEventListener("pointerdown", onDown)
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerup", onUp)
      canvas.removeEventListener("pointercancel", onUp)
    }
  }, [])

  const { from, to } = LEGS[leg]
  return (
    <figure className="flex flex-col items-center">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`A globe with a plane flying between ${PLACES.map((p) => p.name).join(", ")}.`}
        // color and accent-color carry the theme's ink and accent into the drawing.
        className="aspect-square w-full max-w-[36rem] cursor-grab touch-pan-y text-foreground [accent-color:var(--signal)] active:cursor-grabbing"
      />
      <figcaption className="mt-2 text-sm text-muted-foreground" aria-live="off">
        Flying <span className="text-foreground">{from.name}</span> → <span className="text-foreground">{to.name}</span>
      </figcaption>
    </figure>
  )
}

/** A resolved rgb()/rgba()/hex colour at a given opacity. */
function withAlpha(color: string, alpha: number) {
  const rgb = color.match(/\d+(\.\d+)?/g)
  if (color.startsWith("rgb") && rgb) return `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]} / ${alpha})`
  return color
}
