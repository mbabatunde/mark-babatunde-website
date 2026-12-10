export interface AskMarkEntry {
  id: string
  question: string
  /** Mark's answer, word for word. URLs in it are shown as links. */
  answer: string
}

// Prefilled questions and answers for the Ask Mark panel. Written by Mark,
// not generated: add or edit entries here.
export const ASK_MARK: AskMarkEntry[] = [
  { id: "soccer", question: "Favorite soccer team?", answer: "Real Madrid" },
  { id: "nba", question: "Favorite NBA team?", answer: "Oklahoma City Thunder" },
  { id: "skill", question: "Favorite SKILL?", answer: "Emil Kowalski's AI for all https://aiforui.dev/skills" },
  {
    id: "album",
    question: "Current album on rotation?",
    answer: "Been really liking soundtracks lately. The Theory of Everything is my favorite right now",
  },
  {
    id: "reading",
    question: "Currently reading anything?",
    answer: "Wrapping up Plato in 90 Minutes and starting On the Edge by Nate Silver",
  },
]
