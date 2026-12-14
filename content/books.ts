import type { BookEntry } from "@/lib/books"

/**
 * Everything on the Books page, newest at the top. The page groups them by
 * year and month, using finishedOn, else startedOn, else addedOn. The first
 * "reading" book also shows on the home page.
 *
 * To add a book:
 * 1. Save its cover as a JPEG in public/covers/books/, named like the title
 *    in lower case with dashes: "Ali: A Life" → ali-a-life.jpg.
 * 2. Add an entry at the top of the list (copy one below). Only title, author,
 *    status and addedOn (today, "YYYY-MM-DD") are required. When you finish
 *    one, set status to "finished", add finishedOn and a rating out of 5.
 * 3. Commit and push. The build stops with a clear message if something is off.
 */
export const BOOKS: BookEntry[] = [
  {
    title: "On the Edge",
    author: "Nate Silver",
    status: "reading",
    addedOn: "2026-12-13",
    cover: "/covers/books/on-the-edge.jpg",
  },
  {
    title: "Plato in 90 Minutes",
    author: "Paul Strathern",
    status: "reading",
    addedOn: "2026-12-13",
    cover: "/covers/books/plato-in-90-minutes.jpg",
  },
  {
    title: "Ali: A Life",
    author: "Jonathan Eig",
    status: "dropped",
    addedOn: "2026-07-08",
    cover: "/covers/books/ali-a-life.jpg",
  },
  {
    title: "Black Ink",
    author: "Stephanie Stokes Oliver",
    status: "dropped",
    addedOn: "2026-04-23",
    cover: "/covers/books/black-ink.jpg",
    startedOn: "2026-04-15",
  },
  {
    title: "Selected Poems",
    author: "Robert Frost",
    status: "dropped",
    addedOn: "2026-04-23",
    cover: "/covers/books/selected-poems.jpg",
    startedOn: "2026-04-10",
  },
]
