"use client"

import { useEffect } from "react"

// React ignores view transitions the browser skips because the tab went
// hidden, but it matches the exact message, and newer Chrome appends detail
// ("...invalid state. Document hidden"). Swallow those so they don't surface
// as uncaught errors; anything else still reports normally.
function isSkippedTransition(error: unknown) {
  return (
    error instanceof DOMException &&
    error.name === "InvalidStateError" &&
    /transition was aborted because of invalid state|visibility state/i.test(error.message)
  )
}

export function ViewTransitionNoiseFilter() {
  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      if (!isSkippedTransition(event.error)) return
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    const onRejection = (event: PromiseRejectionEvent) => {
      if (!isSkippedTransition(event.reason)) return
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    // Capture phase so this runs ahead of other error reporters.
    window.addEventListener("error", onError, true)
    window.addEventListener("unhandledrejection", onRejection, true)
    return () => {
      window.removeEventListener("error", onError, true)
      window.removeEventListener("unhandledrejection", onRejection, true)
    }
  }, [])

  return null
}
