"use client"

import { useEffect, useState } from "react"
import { useReducedMotion } from "motion/react"
import { HOME_IMAGES } from "@/lib/imagery"
import { HeroImage, PhotoCredit } from "@/components/hero"

const INTERVAL_MS = 7000

// The homepage hero: close-ups that cross-fade one into the next. Only the
// current photo and the one after it are loaded, so the rest cost nothing
// until they're about to show.
export function HomeHero({ children }: { children: React.ReactNode }) {
  const [index, setIndex] = useState(0)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) return
    const id = setInterval(() => {
      if (!document.hidden) setIndex((current) => (current + 1) % HOME_IMAGES.length)
    }, INTERVAL_MS)
    return () => clearInterval(id)
  }, [reducedMotion])

  const image = HOME_IMAGES[index]

  return (
    <section
      data-hero
      aria-label="Introduction"
      className="relative -mt-14 flex min-h-[80svh] items-end overflow-hidden bg-neutral-900 text-white sm:min-h-[86svh]"
    >
      {HOME_IMAGES.map((photo, i) => {
        const upcoming = i === (index + 1) % HOME_IMAGES.length
        if (i !== index && !upcoming && i > index) return null
        return (
          <div
            key={photo.slug}
            className="absolute inset-0 transition-opacity duration-1000 ease-out motion-reduce:transition-none"
            style={{ opacity: i === index ? 1 : 0 }}
          >
            <HeroImage image={photo} priority={i === 0} />
          </div>
        )
      })}
      <div className="relative mx-auto w-full max-w-2xl px-5 pb-10 sm:px-8 sm:pb-14">
        {children}
        <PhotoCredit image={image} className="mt-10 sm:mt-14" />
      </div>
    </section>
  )
}
