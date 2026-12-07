import { Camera, CodeXml, BookOpen, Footprints, Goal, Headphones, type LucideIcon } from "lucide-react"

export interface BadgeDefinition {
  id: string
  label: string
  // Engraved on the back, revealed when the badge is flipped.
  back: [string, string]
  icon: LucideIcon
  // The finish: alloy, carbon, titanium, and one in signal red.
  metal: string
  // Engraving colour that reads on that finish.
  ink: "dark" | "light"
}

export const BADGES: BadgeDefinition[] = [
  { id: "builder", label: "Builder", back: ["Ships", "for the web"], icon: CodeXml, metal: "#c9cbd0", ink: "dark" },
  { id: "runner", label: "Runner", back: ["Miles", "on Strava"], icon: Footprints, metal: "#c8372d", ink: "light" },
  { id: "photographer", label: "Photographer", back: ["Light", "& shadow"], icon: Camera, metal: "#2a2b2f", ink: "light" },
  { id: "reader", label: "Reader", back: ["Pages", "& notes"], icon: BookOpen, metal: "#a8a59d", ink: "dark" },
  { id: "listener", label: "Listener", back: ["On", "Apple Music"], icon: Headphones, metal: "#55585f", ink: "light" },
  { id: "soccer", label: "Soccer", back: ["Live", "in the terminal"], icon: Goal, metal: "#dcdde0", ink: "dark" },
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
