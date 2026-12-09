import { BookOpen } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Book } from "@/lib/types"

interface BookListProps {
  books: Book[]
  showYear?: boolean
  variant?: "default" | "dropped"
}

// The year (when listing past years) and the rating, whichever apply.
function details(book: Book, showYear: boolean) {
  return [showYear && book.year, book.rating !== null && `${book.rating}/5`]
    .filter(Boolean)
    .join(" · ")
}

export function BookList({ books, showYear = false, variant = "default" }: BookListProps) {
  const dropped = variant === "dropped"

  return (
    <ul className="divide-y divide-border">
      {books.map((book) => {
        const info = details(book, showYear)
        return (
        <li key={book.id} className="flex gap-4 py-4 first:pt-1">
          {book.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              loading="lazy"
              decoding="async"
              src={book.cover_url}
              alt=""
              className={cn(
                "media-frame h-16 w-11 shrink-0 rounded-sm bg-muted object-cover",
                dropped && "opacity-60 grayscale"
              )}
            />
          ) : (
            <span className="grid h-16 w-11 shrink-0 place-items-center rounded-sm bg-muted text-muted-foreground">
              <BookOpen className="size-4" strokeWidth={1.5} aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className={cn("truncate text-[0.9375rem] font-medium", dropped && "text-muted-foreground")}>
                {book.title}
              </h3>
              {info && <span className="meta-mono shrink-0">{info}</span>}
            </div>
            <p className="truncate text-sm text-muted-foreground">{book.author}</p>
            {book.notes && (
              <p className="mt-1.5 line-clamp-2 text-[0.8125rem] leading-5 text-pretty text-muted-foreground">
                {book.notes}
              </p>
            )}
          </div>
        </li>
        )
      })}
    </ul>
  )
}
