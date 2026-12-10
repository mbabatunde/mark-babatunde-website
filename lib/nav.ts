import type { GlyphShape } from "@/components/glyph/glyph-scene"

export interface NavLink {
  href: string
  label: string
  /** The small solid that marks this section. */
  shape: GlyphShape
}

export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Home", shape: "icosa" },
  { href: "/blog", label: "Writing", shape: "octa" },
  { href: "/projects", label: "Projects", shape: "tetra" },
  { href: "/books", label: "Books", shape: "cube" },
  { href: "/music", label: "Music", shape: "torus" },
  { href: "/photos", label: "Photos", shape: "dodeca" },
]

/** Shapes for page titles and section headings, by their visible name. */
export const SHAPES: Record<string, GlyphShape> = {
  Writing: "octa",
  Projects: "tetra",
  Books: "cube",
  Music: "torus",
  Photos: "dodeca",
  Activity: "knot",
  Lately: "knot",
}

export function isCurrent(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)
}
