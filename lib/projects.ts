export interface Project {
  name: string
  url: string
  description: string
}

export const projects: Project[] = [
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
