"use client"

import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/**
 * The year, read in the visitor's browser. Pages are prerendered, so a year
 * written on the server would stay at the build's year until the next deploy;
 * `built` fills the server HTML and the browser swaps in today's year.
 */
export function CurrentYear({ built }: { built: number }) {
  return useSyncExternalStore(subscribe, () => new Date().getFullYear(), () => built)
}
