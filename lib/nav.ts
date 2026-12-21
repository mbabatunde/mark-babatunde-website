export interface NavLink {
  href: string
  label: string
  /** The letter after G that opens this section (lib/shortcuts.ts). */
  key: string
}

export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Home", key: "h" },
  { href: "/writing", label: "Writing", key: "w" },
  { href: "/projects", label: "Projects", key: "p" },
  { href: "/books", label: "Books", key: "b" },
  { href: "/music", label: "Music", key: "m" },
  { href: "/photos", label: "Photos", key: "o" },
  { href: "/travel", label: "Travel", key: "t" },
]

export function isCurrent(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)
}
