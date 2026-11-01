import { Star, BookOpen, AlertTriangle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Book } from "@/lib/types"

interface BookListProps {
  books: Book[]
  showYear?: boolean
  variant?: "default" | "dropped"
}

export function BookList({ books, showYear = false, variant = "default" }: BookListProps) {
  const isDropped = variant === "dropped"

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {books.map((book) => (
        <Card
          key={book.id}
          className={
            isDropped
              ? "group overflow-hidden border border-red-200 bg-red-50 py-0 shadow-none transition-all hover:bg-red-100/70 dark:border-red-900/40 dark:bg-red-950/20 dark:hover:bg-red-950/30"
              : "group overflow-hidden border-0 bg-card/50 py-0 shadow-none transition-all hover:bg-card hover:shadow-sm"
          }
        >
          <CardContent className="flex gap-4 p-4">
            {book.cover_url ? (
              <img
                loading="lazy"
                decoding="async"
                src={book.cover_url}
                alt={book.title}
                className={`size-20 shrink-0 rounded-lg object-cover shadow-sm transition-transform group-hover:scale-[1.02] ${
                  isDropped ? "opacity-70 grayscale" : ""
                }`}
              />
            ) : (
              <div className="flex size-20 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
                <BookOpen className="size-8 text-primary/50" />
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col justify-center">
              <h3 className="font-medium text-foreground line-clamp-1">{book.title}</h3>
              <p className="text-sm text-muted-foreground">{book.author}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {isDropped && (
                  <Badge className="gap-1 border-red-200 bg-red-100 text-red-700 hover:bg-red-100 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300">
                    <AlertTriangle className="size-3" />
                    Dropped
                  </Badge>
                )}
                {book.rating && (
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`size-3 ${
                          i < book.rating!
                            ? "fill-primary text-primary"
                            : "text-muted-foreground/30"
                        }`}
                      />
                    ))}
                  </div>
                )}
                {showYear && (
                  <Badge variant="outline" className="text-[10px]">{book.year}</Badge>
                )}
              </div>
              {book.notes && (
                <p className="mt-2 text-xs text-muted-foreground line-clamp-2">
                  {book.notes}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
