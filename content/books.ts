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
 *    status and addedOn (today, "YYYY-MM-DD") are required. Paste the
 *    book's Goodreads address into goodreads; without it, the row links to a
 *    Goodreads search instead. When you finish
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
    goodreads: "https://www.goodreads.com/book/show/204236707-on-the-edge",
  },
  {
    title: "Plato in 90 Minutes",
    author: "Paul Strathern",
    status: "reading",
    addedOn: "2026-12-13",
    cover: "/covers/books/plato-in-90-minutes.jpg",
    goodreads: "https://www.goodreads.com/book/show/30574.Plato_in_90_Minutes",
  },
  {
    title: "Ali: A Life",
    author: "Jonathan Eig",
    status: "dropped",
    addedOn: "2026-07-08",
    cover: "/covers/books/ali-a-life.jpg",
    goodreads: "https://www.goodreads.com/book/show/33413883-ali",
  },
  {
    title: "Black Ink",
    author: "Stephanie Stokes Oliver",
    status: "dropped",
    addedOn: "2026-04-23",
    cover: "/covers/books/black-ink.jpg",
    goodreads: "https://www.goodreads.com/book/show/35297439-black-ink",
    startedOn: "2026-04-15",
  },
  {
    title: "Selected Poems",
    author: "Robert Frost",
    status: "dropped",
    addedOn: "2026-04-23",
    cover: "/covers/books/selected-poems.jpg",
    goodreads: "https://www.goodreads.com/book/show/316943.Selected_Poems",
    startedOn: "2026-04-10",
  },
]
