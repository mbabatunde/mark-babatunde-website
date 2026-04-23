import { PageWrapper } from "@/components/page-wrapper"
import { createClient } from "@/lib/supabase/server"
import { BookList } from "@/components/book-list"
import type { Metadata } from "next"
import type { Book } from "@/lib/types"

export const metadata: Metadata = {
  title: "Books",
  description: "Books I'm reading and have read throughout the year.",
}

async function getBooks(): Promise<Book[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("books")
    .select("*")
    .order("created_at", { ascending: false })
  return data || []
}

export default async function BooksPage() {
  const books = await getBooks()
  
  const currentYear = new Date().getFullYear()
  const reading = books.filter((b) => b.status === "reading")
  const completed = books.filter((b) => b.status === "completed" && b.year === currentYear)
  const wantToRead = books.filter((b) => b.status === "want-to-read")
  const previousYears = books.filter((b) => b.status === "completed" && b.year < currentYear)

  return (
    <PageWrapper>
      <header className="mb-8">
        <h1 className="mb-2 text-2xl font-semibold tracking-tight text-foreground">
          Books
        </h1>
        <p className="text-muted-foreground">
          Tracking what I read throughout the year.
        </p>
      </header>

      {reading.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-medium text-foreground">
            Currently Reading
          </h2>
          <BookList books={reading} />
        </section>
      )}

      {completed.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-medium text-foreground">
            Read in {currentYear}
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({completed.length} {completed.length === 1 ? "book" : "books"})
            </span>
          </h2>
          <BookList books={completed} />
        </section>
      )}

      {wantToRead.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-medium text-foreground">
            Want to Read
          </h2>
          <BookList books={wantToRead} />
        </section>
      )}

      {previousYears.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-medium text-foreground">
            Previous Years
          </h2>
          <BookList books={previousYears} showYear />
        </section>
      )}

      {books.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="mb-2 text-lg font-medium text-foreground">No books yet</p>
          <p className="text-sm text-muted-foreground">
            Start tracking your reading journey.
          </p>
        </div>
      )}
    </PageWrapper>
  )
}
