import { PageHeader } from "@/components/page-header"
import { PageWrapper } from "@/components/page-wrapper"
import { createPublicClient } from "@/lib/supabase/public"
import { BookList } from "@/components/book-list"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen } from "lucide-react"
import type { Metadata } from "next"
import type { Book } from "@/lib/types"

// Prerendered and refreshed in the background at most once a minute.
export const revalidate = 60

export const metadata: Metadata = {
  title: "Books",
  description: "Books I'm reading and have read throughout the year.",
}

async function getBooks(): Promise<Book[]> {
  const supabase = createPublicClient()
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
      <PageHeader eyebrow="Tracking what I read throughout the year" title="Books" />

      {reading.length > 0 && (
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="section-title">Currently Reading</h2>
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
            <h2 className="section-title">Read in {currentYear}</h2>
            <Badge variant="secondary">{completed.length} books</Badge>
          </div>
          <BookList books={completed} />
        </section>
      )}

      {wantToRead.length > 0 && (
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="section-title">Want to Read</h2>
            <Badge variant="outline">{wantToRead.length}</Badge>
          </div>
          <BookList books={wantToRead} />
        </section>
      )}

      {previousYears.length > 0 && (
        <section className="mb-10">
          <h2 className="section-title mb-4">Previous Years</h2>
          <BookList books={previousYears} showYear />
        </section>
      )}

      {dropped.length > 0 && (
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="section-title">Dropped</h2>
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
