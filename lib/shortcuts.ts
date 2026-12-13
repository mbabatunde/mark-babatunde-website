import { NAV_LINKS, type NavLink } from "@/lib/nav"

/** Press G, then the section's letter. Activity has no nav link but is a section too. */
export const SECTION_SHORTCUTS: NavLink[] = [...NAV_LINKS, { href: "/activity", label: "Activity", key: "a" }]

/** Where "back" goes: a section goes home, a page inside one (a post) to its section. */
export function parentPath(pathname: string) {
  const parts = pathname.split("/").filter(Boolean)
  return parts.length > 1 ? `/${parts.slice(0, -1).join("/")}` : "/"
}

/** Fields where a typed letter is text, not a shortcut. */
export function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
}
