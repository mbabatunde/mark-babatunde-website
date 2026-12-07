import { Camera, CodeXml, BookOpen, Footprints, Goal, Headphones, type LucideIcon } from "lucide-react"

export interface BadgeDefinition {
  id: string
  label: string
  // Engraved on the back, revealed when the badge is flipped.
  back: [string, string]
  icon: LucideIcon
  // The metal's tint: kept soft so the set reads as one family.
  metal: string
}

export const BADGES: BadgeDefinition[] = [
  { id: "builder", label: "Builder", back: ["Ships", "for the web"], icon: CodeXml, metal: "#c7ccd6" },
  { id: "runner", label: "Runner", back: ["Miles", "on Strava"], icon: Footprints, metal: "#d49a6a" },
  { id: "photographer", label: "Photographer", back: ["Light", "& shadow"], icon: Camera, metal: "#9aa0a8" },
  { id: "reader", label: "Reader", back: ["Pages", "& notes"], icon: BookOpen, metal: "#a9c2a6" },
  { id: "listener", label: "Listener", back: ["On", "Apple Music"], icon: Headphones, metal: "#e3a0aa" },
  { id: "soccer", label: "Soccer", back: ["Live", "in the terminal"], icon: Goal, metal: "#dcbf78" },
]

// Shared with the 3D scene, which reads it every frame.
export interface BadgeInteraction {
  hovered: number | null
  // Pointer position over the hovered badge, -1 to 1 on each axis.
  pointer: { x: number; y: number }
  // How many times each badge has been flipped; odd shows its back.
  flips: number[]
  visible: boolean
  invalidate?: () => void
}

// Where a badge sits in its grid cell, from the top. The label takes the
// space underneath, in both the 3D scene and the button overlay.
export const BADGE_CENTER = 0.42
