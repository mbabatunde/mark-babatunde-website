"use client"

import { useSyncExternalStore } from "react"

/** Below md: where the header folds its links into the phone menu. */
export const PHONE_LAYOUT = "(max-width: 767px)"

function subscribe(onChange: () => void) {
  const query = matchMedia(PHONE_LAYOUT)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/**
 * True on the phone layout. Phones skip view transitions: each one first
 * snapshots the whole screen, which stalls a phone for a beat on every tap.
 * False on the server, so the first render matches either way.
 */
export function usePhoneLayout() {
  return useSyncExternalStore(subscribe, () => matchMedia(PHONE_LAYOUT).matches, () => false)
}
