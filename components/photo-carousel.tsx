"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
  type PanInfo,
} from "motion/react"
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"
import { photoLabel } from "@/components/photo-gallery"
import { formatDate } from "@/lib/dates"
import { photoSources } from "@/lib/image"
import type { SizedPhoto } from "@/lib/types"

/** One settle for every move, drag or click: quick, no bounce, carries the throw's speed. */
const SPRING = { type: "spring", stiffness: 240, damping: 32, mass: 1 } as const
/** How long each photo stays before the slideshow moves on. */
const AUTOPLAY_MS = 5000
/** Slides this far from the centre are drawn; the rest stay unloaded until they come close. */
const REACH = 3

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * Where a slide sits for its distance from the centre (`o`, in slides).
 * The centre slide faces you; the first step out turns it and moves it
 * most of a slide's width, each further step tucks in closer behind.
 */
function layout(o: number, width: number) {
  const near = clamp(o, -1, 1)
  const far = o - near
  return {
    x: near * width * 0.68 + far * width * 0.3,
    rotateY: -near * 42,
    scale: 1 - Math.min(Math.abs(o), REACH) * 0.09,
  }
}

function Slide({
  photo,
  index,
  current,
  position,
  width,
  height,
  onSelect,
}: {
  photo: SizedPhoto
  index: number
  current: number
  position: MotionValue<number>
  width: number
  height: number
  onSelect: (index: number) => void
}) {
  // Each slide's transform is set on the slide itself, from the one position.
  const offset = useTransform(position, (p) => index - p)
  const x = useTransform(offset, (o) => layout(o, width).x)
  const rotateY = useTransform(offset, (o) => layout(o, width).rotateY)
  const scale = useTransform(offset, (o) => layout(o, width).scale)
  const zIndex = useTransform(offset, (o) => 100 - Math.round(Math.abs(o) * 10))
  const opacity = useTransform(offset, (o) => clamp(REACH + 0.5 - Math.abs(o), 0, 1))
  const shade = useTransform(offset, (o) => Math.min(Math.abs(o), 2) * 0.22)
  // Past the reach a slide is fully transparent: take it out of rendering
  // altogether, so it costs no style work, layer or reflection each frame.
  const display = useTransform(offset, (o) => (Math.abs(o) >= REACH + 0.5 ? "none" : "block"))

  // Load a photo once it comes near, then keep it.
  const near = Math.abs(index - current) <= REACH
  const [seen, setSeen] = useState(near)
  if (near && !seen) setSeen(true)

  // Fit the whole photo in the slide's box: nothing is cropped.
  const ratio = photo.width / photo.height
  const boxRatio = width / height
  const w = ratio >= boxRatio ? width : height * ratio
  const h = ratio >= boxRatio ? width / ratio : height
  const isCurrent = index === current

  // If the slides have focus, it moves with the current one.
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const el = ref.current
    const active = document.activeElement
    if (isCurrent && el && active !== el && active?.parentElement === el.parentElement) el.focus({ preventScroll: true })
  }, [isCurrent])

  return (
    <motion.button
      ref={ref}
      type="button"
      tabIndex={isCurrent ? 0 : -1}
      aria-hidden={!isCurrent}
      aria-label={isCurrent ? `Open ${photoLabel(photo)}` : undefined}
      onClick={() => onSelect(index)}
      style={{ x, rotateY, scale, zIndex, opacity, display, width: w, height: h, marginLeft: -w / 2, top: 12 + (height - h) / 2 }}
      className="photo-reflect absolute left-1/2 overflow-hidden rounded-xl bg-muted shadow-float will-change-transform"
    >
      {seen && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          // A slide is at most 300px wide (half the stage on a phone).
          {...photoSources(photo, "(max-width: 639px) 50vw, 300px")}
          // The first photo is the page's largest paint: on a slow connection
          // it gets the bandwidth, and the turned-away slides beside it follow.
          fetchPriority={index === 0 ? "high" : "low"}
          alt=""
          width={photo.width}
          height={photo.height}
          decoding="async"
          draggable={false}
          className="size-full object-cover select-none"
        />
      )}
      {/* Side slides dim as they turn away: an opacity change, cheap every frame. */}
      <motion.span aria-hidden="true" style={{ opacity: shade }} className="absolute inset-0 bg-black" />
    </motion.button>
  )
}

export function PhotoCarousel({
  photos,
  onOpen,
  hold = false,
}: {
  photos: SizedPhoto[]
  onOpen: (photo: SizedPhoto) => void
  /** Stops the slideshow for a while, e.g. while a photo is open full size. */
  hold?: boolean
}) {
  const reduce = useReducedMotion()
  // The slideshow plays unless someone pauses it, or asks for less motion.
  const [playing, setPlaying] = useState(true)
  const autoplay = playing && !reduce
  // Hovering or dragging the photos, or focusing one, holds it in place.
  const [hovering, setHovering] = useState(false)
  const [focused, setFocused] = useState(false)
  const [dragging, setDragging] = useState(false)
  const last = photos.length - 1
  const stage = useRef<HTMLDivElement>(null)
  const position = useMotionValue(0)
  const [current, setCurrent] = useState(0)
  const [size, setSize] = useState({ width: 260, height: 347 })
  const motionRef = useRef<AnimationPlaybackControls | null>(null)
  const dragStart = useRef(0)
  const dragged = useRef(false)

  useMotionValueEvent(position, "change", (p) => setCurrent(clamp(Math.round(p), 0, last)))

  // Every 5 seconds, the next photo; after the last, back to the first. Any
  // move restarts the wait, so it never jumps right after someone moves it.
  const held = hold || hovering || focused || dragging
  useEffect(() => {
    if (!autoplay || held || last < 1) return
    const timer = setTimeout(() => latest.current.settle(current === last ? 0 : current + 1), AUTOPLAY_MS)
    return () => clearTimeout(timer)
  }, [autoplay, held, current, last])

  // Slides are sized from the stage: a 3:4 box, smaller on phones.
  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const measure = () => {
      const width = Math.round(clamp(el.clientWidth * 0.5, 180, 300))
      setSize({ width, height: Math.round((width * 4) / 3) })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  /** Settle on a slide. A spring that starts from wherever the last one is: never a jump. */
  function settle(target: number, velocity = 0) {
    motionRef.current?.stop()
    const to = clamp(target, 0, last)
    if (reduce) {
      position.set(to)
      return
    }
    motionRef.current = animate(position, to, { ...SPRING, velocity })
  }

  function select(index: number) {
    if (dragged.current) return
    if (index === current) onOpen(photos[index])
    else settle(index)
  }

  // Dragging: the photos follow the finger, with give past either end.
  const step = size.width * 0.68
  function onPanStart() {
    motionRef.current?.stop()
    dragged.current = true
    setDragging(true)
    dragStart.current = position.get()
  }
  function onPan(_: PointerEvent, info: PanInfo) {
    const raw = dragStart.current - info.offset.x / step
    const over = raw < 0 ? raw : raw > last ? raw - last : 0
    position.set(raw - over * 0.7)
  }
  function onPanEnd(_: PointerEvent, info: PanInfo) {
    const velocity = -info.velocity.x / step
    // A flick carries on to the next photo, never more than one past where
    // the finger let go, so a quick swipe on a phone moves a single photo.
    settle(Math.round(position.get() + clamp(velocity * 0.12, -0.45, 0.45)), velocity)
    setDragging(false)
    // The click that ends a drag is swallowed; the next one (or Enter) isn't.
    setTimeout(() => (dragged.current = false))
  }

  // The wheel listener is attached once; it reads the latest values from here.
  const latest = useRef({ settle, step, last })
  useLayoutEffect(() => {
    latest.current = { settle, step, last }
  })

  // Trackpads and shift-scroll move it sideways; it settles once the scrolling stops.
  useEffect(() => {
    const el = stage.current
    if (!el) return
    let timer: ReturnType<typeof setTimeout>
    function onWheel(event: WheelEvent) {
      const dx = event.shiftKey && event.deltaX === 0 ? event.deltaY : event.deltaX
      if (Math.abs(dx) <= Math.abs(event.deltaY) && !event.shiftKey) return
      event.preventDefault()
      const { step, last } = latest.current
      motionRef.current?.stop()
      position.set(clamp(position.get() + dx / (step * 1.4), -0.25, last + 0.25))
      clearTimeout(timer)
      timer = setTimeout(() => latest.current.settle(Math.round(position.get())), 90)
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => {
      el.removeEventListener("wheel", onWheel)
      clearTimeout(timer)
    }
  }, [position])

  function onKeyDown(event: React.KeyboardEvent) {
    const keys: Record<string, number> = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last }
    if (!(event.key in keys)) return
    event.preventDefault()
    settle(keys[event.key])
  }

  const photo = photos[current]

  return (
    <section aria-roledescription="carousel" aria-label="Photos" onKeyDown={onKeyDown} className="relative">
      <motion.div
        ref={stage}
        onPanStart={onPanStart}
        onPan={onPan}
        onPanEnd={onPanEnd}
        onPointerDown={() => (dragged.current = false)}
        onPointerEnter={(event) => event.pointerType === "mouse" && setHovering(true)}
        onPointerLeave={() => setHovering(false)}
        // Only keyboard focus holds it: a mouse click also focuses a photo, and
        // hovering already covers the mouse.
        onFocus={() => setFocused("keyboard" in document.documentElement.dataset)}
        onBlur={() => setFocused(false)}
        className="relative cursor-grab touch-pan-y overflow-hidden select-none perspective-[1200px] active:cursor-grabbing"
        // Room for the photos and their reflections.
        style={{ height: size.height + 84 }}
      >
        {photos.map((p, i) => (
          <Slide
            key={p.id}
            photo={p}
            index={i}
            current={current}
            position={position}
            width={size.width}
            height={size.height}
            onSelect={select}
          />
        ))}
        {/* The sides fade into the page rather than cut off: two still
            gradients on top, cheaper than masking the moving photos. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-[200] w-[12%] bg-linear-to-r from-background to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-[200] w-[12%] bg-linear-to-l from-background to-transparent" />
      </motion.div>

      <p aria-live={autoplay && !held ? "off" : "polite"} className="mt-1 text-center text-sm">
        <span className="block truncate font-medium">{photo.caption ?? "Untitled"}</span>
        <span className="tabular mt-0.5 block text-muted-foreground">
          {photo.taken_at && <time dateTime={photo.taken_at}>{formatDate(photo.taken_at)}</time>}
          {photo.taken_at && " · "}
          {current + 1} of {photos.length}
        </span>
      </p>

      <div className="mt-4 flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => settle(current - 1)}
          disabled={current === 0}
          aria-label="Previous photo"
          className="press glass grid size-11 shrink-0 place-items-center rounded-full disabled:opacity-40"
        >
          <ChevronLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
        {!reduce && (
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            className="press glass grid size-11 shrink-0 place-items-center rounded-full"
          >
            {playing ? (
              <Pause className="size-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Play className="size-4" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        )}
        <button
          type="button"
          onClick={() => settle(current + 1)}
          disabled={current === last}
          aria-label="Next photo"
          className="press glass grid size-11 shrink-0 place-items-center rounded-full disabled:opacity-40"
        >
          <ChevronRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
