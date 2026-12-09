import type { Metadata } from "next"
import { PageWrapper } from "@/components/page-wrapper"
import { Note, Row, Rows, Section, Sections } from "@/components/section"
import { createPublicClient } from "@/lib/supabase/public"
import type { Book } from "@/lib/types"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

export const metadata: Metadata = {
  title: "Books",
  description: "Books I'm reading and have read throughout the year.",
}

async function getBooks(): Promise<Book[]> {
  const supabase = createPublicClient()
  const { data, error } = await supabase.from("books").select("*").order("created_at", { ascending: false })
  if (error) console.error("Could not load books:", error.message)
  return data || []
}

function BookRows({ books, meta }: { books: Book[]; meta: (book: Book) => React.ReactNode }) {
  return (
    <Rows>
      {books.map((book) => (
        <Row key={book.id} title={book.title} description={book.author} meta={meta(book)} />
      ))}
    </Rows>
  )
}

const rating = (book: Book) => (book.rating !== null ? `${book.rating}/5` : null)

export default async function BooksPage() {
  const books = await getBooks()
  const currentYear = new Date().getFullYear()

  const groups = [
    { title: "Reading", books: books.filter((b) => b.status === "reading"), meta: () => "Now" },
    {
      title: String(currentYear),
      books: books.filter((b) => b.status === "completed" && b.year === currentYear),
      meta: rating,
    },
    {
      title: "Earlier",
      books: books
        .filter((b) => b.status === "completed" && b.year < currentYear)
        .sort((a, b) => b.year - a.year),
      meta: (book: Book) => [book.year, rating(book)].filter(Boolean).join(" · "),
    },
    { title: "Up next", books: books.filter((b) => b.status === "want-to-read"), meta: () => null },
    { title: "Dropped", books: books.filter((b) => b.status === "dropped"), meta: () => null },
  ].filter((group) => group.books.length > 0)

  return (
    <PageWrapper title="Books">
      <Sections>
        <Section>
          <Note>What I&apos;m reading, and what I&apos;ve read, year by year.</Note>
        </Section>
        {groups.length > 0 ? (
          groups.map((group) => (
            <Section key={group.title} title={group.title}>
              <BookRows books={group.books} meta={group.meta} />
            </Section>
          ))
        ) : (
          <Section>
            <Note>Books will show up here as I log them.</Note>
          </Section>
        )}
      </Sections>
    </PageWrapper>
  )
}
