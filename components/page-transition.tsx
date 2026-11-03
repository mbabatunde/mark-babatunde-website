"use client"

import { useLayoutEffect, useRef, useSyncExternalStore, ViewTransition } from "react"
import { usePathname } from "next/navigation"

const PHONE = "(max-width: 639px)"

function subscribe(onChange: () => void) {
  const query = matchMedia(PHONE)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

// Desktop cross-fades pages with a view transition. Phones skip it: the
// transition first snapshots the whole screen, which stalls a phone for a
// noticeable beat on every tap. There the new page just fades up in place,
// an animation the GPU runs on its own.
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const phone = useSyncExternalStore(subscribe, () => matchMedia(PHONE).matches, () => false)
  const ref = useRef<HTMLDivElement>(null)
  const previous = useRef(pathname)

  useLayoutEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    if (!phone || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    ref.current?.animate(
      [
        { opacity: 0, transform: "translateY(6px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 260, easing: "cubic-bezier(0.32, 0.72, 0, 1)" }
    )
  }, [pathname, phone])

  return (
    <ViewTransition default={phone ? "none" : "page-fade"}>
      {/* The glass bars mirror this on browsers without backdrop refraction. */}
      <div ref={ref} data-glass-source>
        {children}
      </div>
    </ViewTransition>
  )
}
