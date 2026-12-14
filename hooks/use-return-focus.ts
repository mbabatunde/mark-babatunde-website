"use client"

import { useCallback, useRef } from "react"

/**
 * Sends focus back to whatever opened a dialog once it closes.
 *
 * Radix's modal Dialog returns focus only to its own <Dialog.Trigger>; with no
 * trigger (a dialog opened by a shortcut, an event or a list item) focus falls
 * to <body> and keyboard users lose their place. Call `remember` from
 * onOpenAutoFocus, which runs before focus moves into the dialog, and pass
 * `onCloseAutoFocus` straight through.
 */
export function useReturnFocus() {
  const opener = useRef<HTMLElement | null>(null)

  const remember = useCallback(() => {
    const active = document.activeElement
    opener.current = active instanceof HTMLElement && active !== document.body ? active : null
  }, [])

  const onCloseAutoFocus = useCallback((event: Event) => {
    const target = opener.current
    opener.current = null
    // Leave focus alone if something else has claimed it, such as a panel the
    // dialog opened as it closed (⌘K → Ask Mark).
    const claimed = document.activeElement && document.activeElement !== document.body
    if (!target?.isConnected || claimed) return
    event.preventDefault()
    target.focus({ preventScroll: true })
  }, [])

  return { remember, onCloseAutoFocus }
}
