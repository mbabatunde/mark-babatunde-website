"use client"

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, ViewTransition } from "react"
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
  const fromHistory = useRef(false)

  // Back and forward keep the browser's own scroll restoration.
  useEffect(() => {
    const mark = () => (fromHistory.current = true)
    window.addEventListener("popstate", mark)
    return () => window.removeEventListener("popstate", mark)
  }, [])

  useLayoutEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    // Every new page starts at the top. Next.js scrolls the new segment into
    // view instead, which can stop a few pixels short on some pages. This runs
    // after its scroll (parents' layout effects run after their children's).
    if (!fromHistory.current && !location.hash) window.scrollTo({ top: 0, behavior: "instant" })
    fromHistory.current = false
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
      <div ref={ref} className="flex flex-1 flex-col">
        {children}
      </div>
    </ViewTransition>
  )
}
