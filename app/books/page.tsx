import type { Metadata } from "next"
import { pageMetadata } from "@/lib/metadata"
import { PageWrapper } from "@/components/page-wrapper"
import { Month, Note, Row, Rows, Section, Sections } from "@/components/section"
import { StarRating } from "@/components/star-rating"
import { bookDate, getBooks, goodreadsUrl, type Book } from "@/lib/books"
import { groupByYearMonth } from "@/lib/dates"

export const metadata: Metadata = pageMetadata({
  title: "Books",
  description: "Books I’m reading and have read throughout the year.",
  path: "/books",
})

const STATUS: Record<Book["status"], string> = {
  reading: "Reading",
  finished: "Finished",
  "want-to-read": "Up next",
  dropped: "Dropped",
}

function status(book: Book) {
  if (book.status === "finished" && book.rating !== undefined) return <StarRating rating={book.rating} />
  return STATUS[book.status]
}

export default function BooksPage() {
  const years = groupByYearMonth(getBooks(), bookDate)

  return (
    <PageWrapper title="Books" description="What I’m reading, and what I’ve read, month by month.">
      <Sections>
        {years.length > 0 ? (
          years.map(({ year, months }) => (
            <Section key={year} title={String(year)}>
              {months.map((month) => (
                <Month key={month.key} label={month.label}>
                  <Rows>
                    {month.items.map((book) => (
                      <Row
                        key={book.slug}
                        title={book.title}
                        description={book.author}
                        meta={status(book)}
                        href={goodreadsUrl(book)}
                        image={book.cover}
                        imageShape="book"
                      />
                    ))}
                  </Rows>
                </Month>
              ))}
            </Section>
          ))
        ) : (
          <Note>Books will show up here as I log them.</Note>
        )}
      </Sections>
    </PageWrapper>
  )
}
