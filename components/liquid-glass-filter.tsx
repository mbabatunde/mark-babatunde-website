"use client"

import { useEffect, useRef, useState, type RefObject } from "react"

type Mode = "backdrop" | "mirror"

// Chromium can run an SVG filter inside `backdrop-filter`, bending the real
// page behind the glass. Safari (every iOS browser) and Firefox can't, but they
// can filter an element's own content, so there the glass holds a live mirror
// of the page and bends that instead.
function refractionMode(): Mode | null {
  if (matchMedia("(prefers-reduced-transparency: reduce)").matches) return null
  const brands = (navigator as Navigator & {
    userAgentData?: { brands: { brand: string }[] }
  }).userAgentData?.brands
  return brands?.some((b) => b.brand === "Chromium") ? "backdrop" : "mirror"
}

// Paints a displacement map for a pill-shaped lens. Red and green encode how
// far to shift the backdrop sideways and vertically; near the rim the shift
// points inward, so the content behind it bends like it would through the
// curved edge of a glass slab. The middle stays flat and clear.
function lensMap(width: number, height: number) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")!
  const image = ctx.createImageData(width, height)
  const radius = height / 2
  // Only a band along the rim bends; the rest of the lens stays flat.
  const bezel = radius * 0.65

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5
      const py = y + 0.5
      // Nearest point on the pill's spine, then the outward normal from it.
      const sx = Math.min(Math.max(px, radius), width - radius)
      const nx = px - sx
      const ny = py - radius
      const fromSpine = Math.hypot(nx, ny) || 1
      const toRim = Math.max(0, radius - fromSpine)
      const bend = (1 - Math.min(toRim / bezel, 1)) ** 2

      const i = (y * width + x) * 4
      image.data[i] = 128 - (nx / fromSpine) * bend * 127
      image.data[i + 1] = 128 - (ny / fromSpine) * bend * 127
      image.data[i + 2] = 128
      image.data[i + 3] = 255
    }
  }

  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

// View transition names must be unique, and React puts them on the page
// mid-transition; a copied name would make the browser skip the transition.
function unname(el: Element) {
  const style = (el as HTMLElement).style
  if (!style?.viewTransitionName) return
  style.removeProperty("view-transition-name")
  style.removeProperty("view-transition-class")
}

// Keeps a copy of the page content inside `layer`, lined up with the real
// page so the glass shows exactly what's beneath it. Attribute and text
// changes (the waveform, entrance animations) are copied across as they
// happen; structural changes such as a new route rebuild the copy.
function mirrorPage(layer: HTMLElement) {
  const source = document.querySelector<HTMLElement>("[data-glass-source]")
  if (!source) return () => {}

  let copy: HTMLElement | null = null
  // Set when the page's structure changed and the copy no longer matches it.
  let stale = false
  let rebuildTimer = 0
  let rebuildIdle = 0

  const place = () => {
    if (!copy) return
    const from = source.getBoundingClientRect()
    const to = layer.getBoundingClientRect()
    copy.style.width = `${from.width}px`
    // A 2D translate, deliberately: a 3D one (or will-change) promotes the
    // copy to its own GPU layer, which iOS Safari paints outside the filter.
    copy.style.transform = `translate(${from.left - to.left}px, ${from.top - to.top}px)`
  }

  const build = () => {
    rebuildTimer = 0
    copy?.remove()
    copy = source.cloneNode(true) as HTMLElement
    copy.removeAttribute("data-glass-source")
    copy.inert = true
    // The copy sits earlier in the document than the page, so duplicate ids
    // would hijack anchor links and getElementById.
    for (const el of copy.querySelectorAll("[id]")) el.removeAttribute("id")
    for (const el of copy.querySelectorAll("[style]")) unname(el)
    unname(copy)
    stale = false
    layer.prepend(copy)
    place()
  }

  // The copy is an exact clone, so a node's twin sits at the same child
  // indexes below the copy's root as the node does below the page's root.
  const twinOf = (node: Node) => {
    if (!copy || node === source) return null
    const path: number[] = []
    for (let n = node; n !== source; n = n.parentNode!) {
      if (!n.parentNode) return null
      path.push(Array.prototype.indexOf.call(n.parentNode.childNodes, n))
    }
    let twin: Node | undefined = copy
    for (let i = path.length - 1; i >= 0 && twin; i--) twin = twin.childNodes[path[i]]
    return twin ?? null
  }

  // After a route change, hide the stale copy (the bar falls back to its
  // frosted glass) and rebuild once the page transition is over and the
  // browser is idle, so cloning never competes with the animation.
  const scheduleRebuild = () => {
    stale = true
    if (copy) copy.style.visibility = "hidden"
    if (rebuildTimer) return
    rebuildTimer = window.setTimeout(() => {
      if ("requestIdleCallback" in window) rebuildIdle = requestIdleCallback(build, { timeout: 600 })
      else build()
    }, 350)
  }

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "childList") {
        scheduleRebuild()
        continue
      }
      if (stale) continue
      const twin = twinOf(record.target)
      if (!twin) continue
      if (record.type === "characterData") {
        twin.nodeValue = record.target.nodeValue
      } else if (record.attributeName && record.attributeName !== "id") {
        const value = (record.target as Element).getAttribute(record.attributeName)
        if (value === null) (twin as Element).removeAttribute(record.attributeName)
        else (twin as Element).setAttribute(record.attributeName, value)
        if (record.attributeName === "style") unname(twin as Element)
      }
    }
  })

  build()
  observer.observe(source, { subtree: true, childList: true, attributes: true, characterData: true })
  window.addEventListener("scroll", place, { passive: true })
  window.addEventListener("resize", place)
  const resize = new ResizeObserver(place)
  resize.observe(source)

  return () => {
    clearTimeout(rebuildTimer)
    if (rebuildIdle) cancelIdleCallback(rebuildIdle)
    observer.disconnect()
    resize.disconnect()
    window.removeEventListener("scroll", place)
    window.removeEventListener("resize", place)
    copy?.remove()
  }
}

// Render inside the glass element it refracts.
export function LiquidGlassFilter({
  id,
  targetRef,
  strength = 9,
}: {
  id: string
  targetRef: RefObject<HTMLElement | null>
  strength?: number
}) {
  const layerRef = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<Mode | null>(null)
  const [lens, setLens] = useState<{ width: number; height: number; map: string } | null>(null)

  useEffect(() => setMode(refractionMode()), [])

  useEffect(() => {
    const target = targetRef.current
    if (!target || !mode) return

    let frame = 0
    const observer = new ResizeObserver(([entry]) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const width = Math.round(entry.borderBoxSize[0].inlineSize)
        const height = Math.round(entry.borderBoxSize[0].blockSize)
        // Hidden (e.g. the tab bar on desktop): nothing to refract.
        if (!width || !height) return setLens(null)
        setLens((prev) =>
          prev?.width === width && prev.height === height
            ? prev
            : { width, height, map: lensMap(width, height) }
        )
      })
    })
    observer.observe(target)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [targetRef, mode])

  // Switch the glass over only once the filter exists.
  const active = lens !== null
  useEffect(() => {
    const target = targetRef.current
    const layer = layerRef.current
    if (!target || !mode || !active) return

    target.dataset.refract = mode
    if (mode === "backdrop") {
      target.style.backdropFilter = `url(#${id})`
      return () => {
        delete target.dataset.refract
        target.style.backdropFilter = ""
      }
    }

    if (!layer) return
    const stop = mirrorPage(layer)
    return () => {
      stop()
      delete target.dataset.refract
    }
  }, [id, targetRef, mode, active])

  return (
    <>
      {lens && (
        <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute">
          {/* Region relative to the element: WebKit drops filters whose region
              is given in pixels. The map stretches to fill it. */}
          <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            <feImage href={lens.map} preserveAspectRatio="none" result="map" />
            {/* Light blur only, so text underneath stays legible as it bends. */}
            <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="soft" />
            <feDisplacementMap in="soft" in2="map" scale={strength * 2} xChannelSelector="R" yChannelSelector="G" result="bent" />
            <feColorMatrix in="bent" type="saturate" values="1.6" />
          </filter>
        </svg>
      )}
      {/* The outer layer rounds the corners; the inner one carries the
          filter. iOS Safari is unreliable when one element does both. */}
      {mode === "mirror" && (
        <div aria-hidden="true" className="liquid-glass-mirror">
          <div
            ref={layerRef}
            className="liquid-glass-mirror-surface"
            style={lens ? { filter: `url(#${id})` } : undefined}
          />
        </div>
      )}
    </>
  )
}
