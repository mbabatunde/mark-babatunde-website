"use client"

import Link from "next/link"
import { createContext, useCallback, useContext, useEffect, useRef } from "react"
import { domAnimation, LazyMotion, MotionConfig } from "motion/react"
import { cn } from "@/lib/utils"
import { ArrowRightIcon } from "@/components/icons/arrow-right"
import { ArrowUpRightIcon } from "@/components/icons/arrow-up-right"
import { BookTextIcon } from "@/components/icons/book-text"
import { CompassIcon } from "@/components/icons/compass"
import { Disc3Icon } from "@/components/icons/disc-3"
import { GithubIcon } from "@/components/icons/github"
import { LinkedinIcon } from "@/components/icons/linkedin"

// Icons from https://lucide-animated.com, looked up by name so server
// components can use them without passing component references.
const ICONS = {
  "arrow-right": ArrowRightIcon,
  "arrow-up-right": ArrowUpRightIcon,
  "book-text": BookTextIcon,
  compass: CompassIcon,
  "disc-3": Disc3Icon,
  github: GithubIcon,
  linkedin: LinkedinIcon,
}

interface IconHandle {
  startAnimation: () => void
  stopAnimation: () => void
}

const HoverGroupContext = createContext<((handle: IconHandle) => () => void) | null>(null)

interface HoverGroupProps {
  children: React.ReactNode
  className?: string
  href?: string
  external?: boolean
}

// Plays every AnimatedIcon inside when the whole link or row is hovered or
// focused, instead of only when the icon itself is under the pointer.
export function HoverGroup({ children, className, href, external }: HoverGroupProps) {
  const handles = useRef(new Set<IconHandle>())
  const register = useCallback((handle: IconHandle) => {
    handles.current.add(handle)
    return () => {
      handles.current.delete(handle)
    }
  }, [])

  const start = () => handles.current.forEach((handle) => handle.startAnimation())
  const stop = () => handles.current.forEach((handle) => handle.stopAnimation())
  const events = { onMouseEnter: start, onMouseLeave: stop, onFocus: start, onBlur: stop }

  const content = (
    <HoverGroupContext.Provider value={register}>
      {/* The icons use the lightweight `m` components; this loads just the
          animation features they need instead of all of Motion. */}
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </LazyMotion>
    </HoverGroupContext.Provider>
  )

  if (href && external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} {...events}>
        {content}
      </a>
    )
  }
  if (href) {
    return (
      <Link href={href} className={className} {...events}>
        {content}
      </Link>
    )
  }
  return (
    <div className={className} {...events}>
      {content}
    </div>
  )
}

export function AnimatedIcon({
  name,
  size = 16,
  className,
}: {
  name: keyof typeof ICONS
  size?: number
  className?: string
}) {
  const register = useContext(HoverGroupContext)
  const ref = useRef<IconHandle>(null)

  useEffect(() => {
    if (!register) return
    return register({
      startAnimation: () => ref.current?.startAnimation(),
      stopAnimation: () => ref.current?.stopAnimation(),
    })
  }, [register])

  const Icon = ICONS[name]
  return (
    <Icon
      // Only take control when inside a HoverGroup; otherwise the icon
      // animates on its own hover.
      ref={register ? ref : undefined}
      size={size}
      aria-hidden="true"
      className={cn("inline-flex shrink-0", className)}
    />
  )
}
