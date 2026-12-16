import { BOOKS } from "@/content/books"
import { slugify, checkEntries, type CalendarDate } from "@/lib/content"

export type BookStatus = "reading" | "finished" | "want-to-read" | "dropped"

/** One book in content/books.ts. Only title, author, status and addedOn are required. */
export interface BookEntry {
  title: string
  author: string
  status: BookStatus
  /** The day it went on the list, as "YYYY-MM-DD". */
  addedOn: CalendarDate
  /** Out of 5, in steps of 0.25. Leave out if not rated. */
  rating?: number
  /** A path under public/, e.g. "/covers/books/ali-a-life.jpg". */
  cover?: string
  startedOn?: CalendarDate
  finishedOn?: CalendarDate
  notes?: string
  /** The book's Goodreads page. Without one, the row links to a Goodreads search for it. */
  goodreads?: string
  slug?: string
}

export interface Book extends BookEntry {
  slug: string
}

const books: Book[] = checkEntries(
  "content/books.ts",
  BOOKS.map((book) => ({ ...book, slug: book.slug ?? slugify(book.title) }))
)

/** Every book, newest first: the order of content/books.ts. */
export function getBooks(): Book[] {
  return books
}

/** The day a book is filed under on the Books page: finished, else started, else added. */
export function bookDate(book: BookEntry): CalendarDate {
  return book.finishedOn ?? book.startedOn ?? book.addedOn
}

/** Where a book's row links: its Goodreads page, else a Goodreads search for its title and author. */
export function goodreadsUrl(book: BookEntry): string {
  return book.goodreads ?? `https://www.goodreads.com/search?q=${encodeURIComponent(`${book.title} ${book.author}`)}`
}

/** The book being read now, if any: the first one marked "reading". */
export function getCurrentBook(): Book | null {
  return books.find((book) => book.status === "reading") ?? null
}
