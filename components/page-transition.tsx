"use client"

import { useEffect, useLayoutEffect, useRef, ViewTransition } from "react"
import { usePathname } from "next/navigation"
import { usePhoneLayout } from "@/hooks/use-phone-layout"

// Desktop cross-fades pages with a view transition. Phones skip it: the
// transition first snapshots the whole screen, which stalls a phone for a
// noticeable beat on every tap. There the new page just fades up in place,
// an animation the GPU runs on its own.
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const phone = usePhoneLayout()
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
    const history = fromHistory.current
    if (!history && !location.hash) window.scrollTo({ top: 0, behavior: "instant" })
    fromHistory.current = false
    // From the phone menu, the page is already in place under the sheet, and
    // the sheet's fade is its entrance: a rise as well would be two motions.
    const fromMenu = "menuNav" in document.documentElement.dataset
    delete document.documentElement.dataset.menuNav
    if (fromMenu) return
    // Back and Forward (the back arrow, [ and the browser's own buttons) get
    // no view transition: React skips them to keep scroll restoration. Those,
    // and every page on a phone, rise in here instead.
    if ((!phone && !history) || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    ref.current?.animate(
      [
        { opacity: 0, transform: "translateY(8px)" },
        { opacity: 1, transform: "none" },
      ],
      // The same rise as the cross-fade in globals.css (page-in, --ease-out).
      { duration: 300, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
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
