"use client"

import { Component, useEffect, useRef, useState, type ReactNode } from "react"
import dynamic from "next/dynamic"
import { useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"
import { BADGE_CENTER, BADGES, type BadgeInteraction } from "./badge-data"

// three.js only loads once the badges are about to scroll into view.
const BadgeScene = dynamic(() => import("./badge-scene"), { ssr: false })

// Without WebGL, fall back to the flat badges instead of an empty strip.
class WebGLBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function Badges() {
  const stageRef = useRef<HTMLDivElement>(null)
  const iconsRef = useRef<HTMLDivElement>(null)
  const interaction = useRef<BadgeInteraction>({
    hovered: null,
    pointer: { x: 0, y: 0 },
    flips: BADGES.map(() => 0),
    visible: false,
  })
  const reducedMotion = useReducedMotion() ?? false
  const [nearView, setNearView] = useState(false)
  const [icons, setIcons] = useState<string[] | null>(null)
  const [ready, setReady] = useState(false)
  const [webgl, setWebgl] = useState(true)
  const [flipped, setFlipped] = useState(() => BADGES.map(() => false))

  // The badge faces reuse the page's own lucide icons, serialized to SVG.
  useEffect(() => {
    const svgs = Array.from(iconsRef.current?.querySelectorAll("svg") ?? [])
    const serializer = new XMLSerializer()
    setIcons(svgs.map((svg) => serializer.serializeToString(svg)))
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        interaction.current.visible = entry.isIntersecting
        if (entry.isIntersecting) {
          setNearView(true)
          interaction.current.invalidate?.()
        }
      },
      { rootMargin: "200px 0px" }
    )
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  const point = (index: number) => (event: React.PointerEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const it = interaction.current
    it.hovered = index
    it.pointer.x = Math.max(-1, Math.min(1, (event.clientX - rect.left - rect.width / 2) / (rect.width / 2)))
    it.pointer.y = Math.max(
      -1,
      Math.min(1, (event.clientY - rect.top - rect.height * BADGE_CENTER) / (rect.height * BADGE_CENTER))
    )
    it.invalidate?.()
  }

  const leave = (index: number) => () => {
    const it = interaction.current
    if (it.hovered === index) it.hovered = null
    it.invalidate?.()
  }

  const flip = (index: number) => () => {
    interaction.current.flips[index] += 1
    interaction.current.invalidate?.()
    setFlipped((current) => current.map((value, i) => (i === index ? !value : value)))
  }

  const show3d = nearView && webgl && icons !== null

  return (
    <div>
      <div ref={stageRef} className="relative aspect-[5/4] w-full sm:aspect-[5/1]">
        {show3d && (
          <div
            aria-hidden="true"
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-out",
              ready ? "opacity-100" : "opacity-0"
            )}
          >
            <WebGLBoundary onError={() => setWebgl(false)}>
              <BadgeScene
                icons={icons}
                interaction={interaction}
                reducedMotion={reducedMotion}
                onReady={() => setReady(true)}
              />
            </WebGLBoundary>
          </div>
        )}
        <ul className="absolute inset-0 grid grid-cols-3 grid-rows-2 sm:grid-cols-6 sm:grid-rows-1">
          {BADGES.map((badge, i) => {
            const Icon = badge.icon
            return (
              <li key={badge.id} className="min-w-0">
                <button
                  type="button"
                  aria-pressed={flipped[i]}
                  aria-label={`${badge.label} badge: ${badge.back.join(" ")}`}
                  onPointerMove={point(i)}
                  onPointerLeave={leave(i)}
                  onFocus={() => {
                    interaction.current.hovered = i
                    interaction.current.pointer = { x: 0, y: 0 }
                    interaction.current.invalidate?.()
                  }}
                  onBlur={leave(i)}
                  onClick={flip(i)}
                  className="group relative flex size-full touch-manipulation flex-col items-center justify-end rounded-xl pb-1 [-webkit-tap-highlight-color:transparent]"
                >
                  {!webgl && (
                    <span
                      className="absolute left-1/2 grid aspect-square w-[58%] max-w-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-border bg-muted text-muted-foreground"
                      style={{ top: `${BADGE_CENTER * 100}%` }}
                    >
                      <Icon className="size-1/2" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                  )}
                  <span className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground transition-colors group-hover:text-foreground group-focus-visible:text-foreground">
                    {badge.label}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      {/* Source art for the badge faces, never shown. */}
      <div ref={iconsRef} hidden>
        {BADGES.map(({ id, icon: Icon }) => (
          <Icon key={id} size={256} strokeWidth={1.75} aria-hidden="true" />
        ))}
      </div>
    </div>
  )
}
