import { Star } from "lucide-react"
import type { Book } from "@/lib/types"

interface BookListProps {
  books: Book[]
  showYear?: boolean
}

export function BookList({ books, showYear = false }: BookListProps) {
  return (
    <ul className="space-y-4">
      {books.map((book) => (
        <li
          key={book.id}
          className="flex gap-4 rounded-lg py-2"
        >
          {book.cover_url ? (
            <img
              src={book.cover_url}
              alt={book.title}
              className="h-24 w-16 shrink-0 rounded object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-24 w-16 shrink-0 items-center justify-center rounded bg-muted text-muted-foreground">
              <span className="text-xl">📚</span>
            </div>
          )}
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <h3 className="font-medium text-foreground">{book.title}</h3>
            <p className="text-sm text-muted-foreground">{book.author}</p>
            <div className="mt-1 flex items-center gap-3">
              {book.rating && (
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3 w-3 ${
                        i < book.rating!
                          ? "fill-foreground text-foreground"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
              )}
              {showYear && (
                <span className="text-xs text-muted-foreground">{book.year}</span>
              )}
            </div>
            {book.notes && (
              <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                {book.notes}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
