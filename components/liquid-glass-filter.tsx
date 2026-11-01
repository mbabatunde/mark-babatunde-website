"use client"

import { useEffect, useState, type RefObject } from "react"

// Only Chromium can run an SVG filter inside `backdrop-filter`. Safari and
// Firefox keep the plain frosted glass from the stylesheet.
function supportsRefraction() {
  const brands = (navigator as Navigator & {
    userAgentData?: { brands: { brand: string }[] }
  }).userAgentData?.brands
  return (
    !!brands?.some((b) => b.brand === "Chromium") &&
    !matchMedia("(prefers-reduced-transparency: reduce)").matches
  )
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

export function LiquidGlassFilter({
  id,
  targetRef,
  strength = 9,
}: {
  id: string
  targetRef: RefObject<HTMLElement | null>
  strength?: number
}) {
  const [lens, setLens] = useState<{ width: number; height: number; map: string } | null>(null)

  useEffect(() => {
    const target = targetRef.current
    if (!target || !supportsRefraction()) return

    let frame = 0
    const observer = new ResizeObserver(([entry]) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const width = Math.round(entry.borderBoxSize[0].inlineSize)
        const height = Math.round(entry.borderBoxSize[0].blockSize)
        // Hidden (e.g. the tab bar on desktop): nothing to refract.
        if (!width || !height) return setLens(null)
        setLens({ width, height, map: lensMap(width, height) })
      })
    })
    observer.observe(target)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [targetRef])

  // Point the backdrop at the filter only once it exists.
  useEffect(() => {
    const target = targetRef.current
    if (!target || !lens) return
    target.dataset.refract = ""
    target.style.backdropFilter = `url(#${id})`
    return () => {
      delete target.dataset.refract
      target.style.backdropFilter = ""
    }
  }, [id, targetRef, lens])

  if (!lens) return null

  const { width, height, map } = lens
  return (
    <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute">
      <filter
        id={id}
        x="0"
        y="0"
        width={width}
        height={height}
        filterUnits="userSpaceOnUse"
        primitiveUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feImage href={map} x="0" y="0" width={width} height={height} preserveAspectRatio="none" result="map" />
        {/* Light blur only, so text underneath stays legible as it bends. */}
        <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="soft" />
        <feDisplacementMap in="soft" in2="map" scale={strength * 2} xChannelSelector="R" yChannelSelector="G" result="bent" />
        <feColorMatrix in="bent" type="saturate" values="1.6" />
      </filter>
    </svg>
  )
}
