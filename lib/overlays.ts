// How the site's overlays are opened from anywhere (a header button, a
// shortcut, the command menu). Kept apart from the overlays themselves so a
// button that opens one doesn't pull its whole panel into the first download.

export const COMMAND_MENU_EVENT = "command-menu:open"
export const ASK_MARK_EVENT = "ask-mark:open"
export const SHORTCUTS_EVENT = "shortcuts:open"

/** Opens the command menu, e.g. from the header's search button. */
export function openCommandMenu() {
  window.dispatchEvent(new Event(COMMAND_MENU_EVENT))
}

/** Opens the Ask Mark panel, e.g. from the command menu. */
export function openAskMark() {
  window.dispatchEvent(new Event(ASK_MARK_EVENT))
}

/** Opens the keyboard shortcuts list, e.g. from the footer. */
export function openShortcuts() {
  window.dispatchEvent(new Event(SHORTCUTS_EVENT))
}

/** ⌘K, or Ctrl+K: opens and closes the command menu. */
export function isCommandMenuKey(event: KeyboardEvent) {
  return (event.key === "k" || event.key === "K") && (event.metaKey || event.ctrlKey)
}
