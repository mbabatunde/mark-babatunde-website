import { PageWrapper } from "@/components/page-wrapper"
import { createClient } from "@/lib/supabase/server"
import { BookList } from "@/components/book-list"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen } from "lucide-react"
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
  const dropped = books.filter((b) => b.status === "dropped")

  return (
    <PageWrapper>
      <header className="mb-10">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/5">
            <BookOpen className="size-5 text-primary" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Books</h1>
        </div>
        <p className="max-w-md text-muted-foreground">
          Tracking what I read throughout the year.
        </p>
      </header>

      {reading.length > 0 && (
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="text-lg font-semibold">Currently Reading</h2>
            <Badge variant="default" className="gap-1">
              <span className="size-1.5 animate-pulse rounded-full bg-white" />
              {reading.length}
            </Badge>
          </div>
          <BookList books={reading} />
        </section>
      )}

      {completed.length > 0 && (
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="text-lg font-semibold">Read in {currentYear}</h2>
            <Badge variant="secondary">{completed.length} books</Badge>
          </div>
          <BookList books={completed} />
        </section>
      )}

      {wantToRead.length > 0 && (
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="text-lg font-semibold">Want to Read</h2>
            <Badge variant="outline">{wantToRead.length}</Badge>
          </div>
          <BookList books={wantToRead} />
        </section>
      )}

      {previousYears.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-semibold">Previous Years</h2>
          <BookList books={previousYears} showYear />
        </section>
      )}

      {dropped.length > 0 && (
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="text-lg font-semibold">Dropped</h2>
            <Badge className="border-red-200 bg-red-100 text-red-700 hover:bg-red-100 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300">
              {dropped.length}
            </Badge>
          </div>
          <BookList books={dropped} variant="dropped" />
        </section>
      )}

      {books.length === 0 && (
        <Card className="border-dashed bg-transparent">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-muted">
              <BookOpen className="size-6 text-muted-foreground" />
            </div>
            <p className="mb-1 font-medium">No books yet</p>
            <p className="text-sm text-muted-foreground">
              Start tracking your reading journey.
            </p>
          </CardContent>
        </Card>
      )}
    </PageWrapper>
  )
}
