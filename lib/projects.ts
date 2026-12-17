export interface Project {
  name: string
  url: string
  /** A few words, for one-line rows. */
  summary: string
  /** What it is, in a word or two: shown beside it in lists. */
  kind: string
  description: string
  /** A square logo in /public, usually the project's own favicon. */
  logo?: string
}

export const PROJECTS: Project[] = [
  {
    name: "CD Moves",
    logo: "/logos/cd-moves.png",
    kind: "3D",
    summary: "a compact disc to spin and zoom",
    url: "https://cd-moves.vercel.app/",
    description: "A shiny, reflective 3D compact disc you can spin, rotate, and zoom.",
  },
  {
    name: "Soccer Stats Terminal",
    kind: "CLI",
    summary: "live soccer in the terminal",
    url: "https://github.com/mbabatunde/soccer-stats-terminal",
    description: "Live European soccer in the terminal: scores that update as you watch, plus a match centre with stats, lineups on a pitch, shot maps, and league tables.",
  },
  {
    name: "Mechanical Keyboard Lab",
    logo: "/logos/mechanical-keyboard-lab.svg",
    kind: "3D",
    summary: "a keyboard that lights up as you type",
    url: "https://keyboards-lab.vercel.app/",
    description: "An interactive 3D mechanical keyboard that lights up as you type.",
  },
  {
    name: "Market Watch",
    logo: "/logos/market-watch.svg",
    kind: "Web app",
    summary: "a live ticker board for US stocks",
    url: "https://stock-tickers-info.vercel.app/",
    description: "A live stock ticker board with real-time prices, daily moves, and a quick-look summary for 30 major US stocks.",
  },
  {
    name: "Learn Cursive",
    logo: "/logos/learn-cursive.svg",
    kind: "3D",
    summary: "cursive, stroke by stroke",
    url: "https://learn-cursive.vercel.app/",
    description: "Interactive cursive lessons: watch every letter written stroke by stroke in 3D or 2D, then practice tracing it.",
  },
  {
    name: "Cassette Player",
    logo: "/logos/cassette-player.svg",
    kind: "3D",
    summary: "a mixtape shelf of 3D cassettes",
    url: "https://cassette-cases.vercel.app/",
    description: "A mixtape shelf of 3D cassettes: pick an album, spin the tape, and slide it into its case.",
  },
  {
    name: "Credit Card Design",
    kind: "3D",
    summary: "a 3D viewer for card designs",
    url: "https://credit-card-wallet-design.vercel.app/",
    description: "An interactive 3D viewer for credit card designs, with front and back views and auto-rotate.",
  },
  {
    name: "NBA Swaps",
    logo: "/logos/nba-swaps.png",
    kind: "Web app",
    summary: "a live tracker for NBA trades",
    url: "https://nbaswaps.com/",
    description: "A live tracker for NBA trades and player movement.",
  },
  {
    name: "Larry June Motivation",
    logo: "/logos/larry-june-motivation.svg",
    kind: "Website",
    summary: "wisdom from Larry June's music",
    url: "https://larryjunemotivation.com/",
    description: "Motivational lyrics and wisdom from Larry June's music.",
  },
]

