"use client"

import { Children, useCallback, useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * A row of cards that scrolls sideways and snaps each card to the edge.
 * Swipe on touch; with a mouse, the arrows step one card at a time.
 */
export function SnapStrip({ children, label }: { children: React.ReactNode; label: string }) {
  const list = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })

  const measure = useCallback(() => {
    const node = list.current
    if (!node) return
    setEdges({
      start: node.scrollLeft <= 1,
      end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 1,
    })
  }, [])

  useEffect(() => {
    const node = list.current
    if (!node) return
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    node.addEventListener("scroll", measure, { passive: true })
    return () => {
      observer.disconnect()
      node.removeEventListener("scroll", measure)
    }
  }, [measure])

  const step = (direction: 1 | -1) => {
    const node = list.current
    const card = node?.querySelector("li")
    if (!node || !card) return
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches
    node.scrollBy({ left: direction * (card.clientWidth + 12), behavior: smooth ? "smooth" : "auto" })
  }

  const arrow =
    "press grid size-8 place-items-center rounded-full border border-border text-muted-foreground hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-35"

  return (
    <div role="group" aria-label={label}>
      <ul
        ref={list}
        className="snap-strip -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-1 sm:-mx-8 sm:scroll-px-8 sm:px-8 md:mx-0 md:scroll-px-0 md:px-0"
      >
        {Children.map(children, (child) => (
          <li className="w-[min(78%,16rem)] shrink-0 snap-start">{child}</li>
        ))}
      </ul>
      <div className={cn("mt-4 hidden justify-end gap-2 pointer-fine:flex", edges.start && edges.end && "pointer-fine:hidden")}>
        <button type="button" className={arrow} onClick={() => step(-1)} disabled={edges.start} aria-label="Previous">
          <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
        </button>
        <button type="button" className={arrow} onClick={() => step(1)} disabled={edges.end} aria-label="Next">
          <ArrowRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
