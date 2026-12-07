export interface Project {
  name: string
  url: string
  description: string
}

export const projects: Project[] = [
  {
    name: "Soccer Stats Terminal",
    url: "https://github.com/mbabatunde/soccer-stats-terminal",
    description: "Live European soccer in the terminal: scores that update as you watch, plus a match centre with stats, lineups on a pitch, shot maps, and league tables.",
  },
  {
    name: "Mechanical Keyboard Lab",
    url: "https://keyboards-lab.vercel.app/",
    description: "An interactive 3D mechanical keyboard that lights up as you type.",
  },
  {
    name: "Market Watch",
    url: "https://stock-tickers-info.vercel.app/",
    description: "A live stock ticker board with real-time prices, daily moves, and a quick-look summary for 30 major US stocks.",
  },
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
