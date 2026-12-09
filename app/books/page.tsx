import { PageHero } from "@/components/hero"
import { IMAGES } from "@/lib/imagery"
import { PageWrapper } from "@/components/page-wrapper"
import { createPublicClient } from "@/lib/supabase/public"
import { BookList } from "@/components/book-list"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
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

function BookSection({
  title,
  books,
  ...listProps
}: { title: string } & React.ComponentProps<typeof BookList>) {
  if (books.length === 0) return null
  const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  return (
    <section aria-labelledby={id}>
      <div className="section-heading">
        <h2 id={id}>{title}</h2>
        <span className="meta-mono">{books.length}</span>
      </div>
      <BookList books={books} {...listProps} />
    </section>
  )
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
    <PageWrapper hero={<PageHero image={IMAGES.whiteMesh} eyebrow="Tracking what I read throughout the year" title="Books" />}>

      {books.length > 0 ? (
        <div className="space-y-14">
          <BookSection title="Currently reading" books={reading} />
          <BookSection title={`Read in ${currentYear}`} books={completed} />
          <BookSection title="Want to read" books={wantToRead} />
          <BookSection title="Previous years" books={previousYears} showYear />
          <BookSection title="Dropped" books={dropped} variant="dropped" />
        </div>
      ) : (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BookOpen aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>No books yet</EmptyTitle>
            <EmptyDescription>Books will show up here as I log them.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </PageWrapper>
  )
}
