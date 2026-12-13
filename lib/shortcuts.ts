import { NAV_LINKS, type NavLink } from "@/lib/nav"

/** Press G, then the section's letter. Activity has no nav link but is a section too. */
export const SECTION_SHORTCUTS: NavLink[] = [...NAV_LINKS, { href: "/activity", label: "Activity", key: "a" }]

/** The page "back" falls back to when there is no earlier page on this site. */
export function parentPath(pathname: string) {
  const parts = pathname.split("/").filter(Boolean)
  return parts.length > 1 ? `/${parts.slice(0, -1).join("/")}` : "/"
}

/**
 * True when the previous history entry is a page on this site, so going back
 * stays here. A visitor who landed from a search result or a link elsewhere
 * has none, and goes up a level instead. Browsers without the Navigation API
 * always go up a level.
 */
export function canGoBackInSite() {
  const navigation = (window as Window & { navigation?: { canGoBack?: boolean } }).navigation
  return navigation?.canGoBack === true
}

/** Fields where a typed letter is text, not a shortcut. */
export function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
}
