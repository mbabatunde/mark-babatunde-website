export interface Project {
  name: string
  url: string
  description: string
}

export const projects: Project[] = [
  {
    name: "Learn Cursive",
    url: "https://learn-cursive.vercel.app/",
    description: "Interactive cursive lessons: watch every letter written stroke by stroke in 3D or 2D, then practice tracing it.",
  },
  {
    name: "Cassette Player",
    url: "https://cassette-cases.vercel.app/",
    description: "A mixtape shelf of 3D cassettes: pick an album, spin the tape, and slide it into its case.",
  },
  {
    name: "Credit Card Design",
    url: "https://credit-card-wallet-design.vercel.app/",
    description: "An interactive 3D viewer for credit card designs, with front and back views and auto-rotate.",
  },
  {
    name: "NBA Swaps",
    url: "https://nbaswaps.com/",
    description: "A live tracker for NBA trades and player movement.",
  },
  {
    name: "Larry June Motivation",
    url: "https://larryjunemotivation.com/",
    description: "Motivational lyrics and wisdom from Larry June's music.",
  },
]

export function projectDomain(url: string) {
  return new URL(url).hostname.replace(/^www\./, "")
}
