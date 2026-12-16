"use client"

import { useEffect, useState, type ComponentType } from "react"
import { ASK_MARK_EVENT, COMMAND_MENU_EVENT, isCommandMenuKey } from "@/lib/overlays"

type Overlay = ComponentType<{ startOpen?: boolean }>

/**
 * Loads an overlay after the page has painted and the browser is idle, so its
 * code never competes with the page itself on a slow connection. If it is
 * asked for first (its event, or its key), it loads at once and opens.
 */
function Deferred({
  load,
  event,
  isKey,
}: {
  load: () => Promise<Overlay>
  event: string
  isKey?: (event: KeyboardEvent) => boolean
}) {
  const [Overlay, setOverlay] = useState<Overlay | null>(null)
  const [startOpen, setStartOpen] = useState(false)

  useEffect(() => {
    if (Overlay) return
    let done = false
    const fetch = () =>
      load().then((component) => {
        if (!done) setOverlay(() => component)
      })
    const open = () => {
      setStartOpen(true)
      fetch()
    }
    const onKey = (e: KeyboardEvent) => {
      if (!isKey?.(e)) return
      e.preventDefault()
      open()
    }
    window.addEventListener(event, open)
    window.addEventListener("keydown", onKey)
    const idle =
      "requestIdleCallback" in window
        ? requestIdleCallback(fetch, { timeout: 3000 })
        : setTimeout(fetch, 1500)
    return () => {
      done = true
      window.removeEventListener(event, open)
      window.removeEventListener("keydown", onKey)
      if ("cancelIdleCallback" in window) cancelIdleCallback(idle as number)
      else clearTimeout(idle)
    }
  }, [Overlay, load, event, isKey])

  return Overlay ? <Overlay startOpen={startOpen} /> : null
}

const loadCommandMenu = () => import("@/components/command-menu").then((m) => m.CommandMenu)
const loadAskMark = () => import("@/components/ask-mark").then((m) => m.AskMark)

/** The command menu (with its toasts) and Ask Mark, loaded once the page is idle. */
export function DeferredOverlays() {
  return (
    <>
      <Deferred load={loadCommandMenu} event={COMMAND_MENU_EVENT} isKey={isCommandMenuKey} />
      <Deferred load={loadAskMark} event={ASK_MARK_EVENT} />
    </>
  )
}
