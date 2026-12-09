"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Plus, Pencil, Trash2, Star } from "lucide-react"
import type { Book } from "@/lib/types"

export default function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [title, setTitle] = useState("")
  const [author, setAuthor] = useState("")
  const [coverUrl, setCoverUrl] = useState("")
  const [status, setStatus] = useState<Book["status"]>("reading")
  const [rating, setRating] = useState<number>(0)
  const [year, setYear] = useState(new Date().getFullYear())
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchBooks()
  }, [])

  async function fetchBooks() {
    const { data } = await supabase
      .from("books")
      .select("*")
      .order("created_at", { ascending: false })
    setBooks(data || [])
  }

  function resetForm() {
    setTitle("")
    setAuthor("")
    setCoverUrl("")
    setStatus("reading")
    setRating(0)
    setYear(new Date().getFullYear())
    setNotes("")
    setEditingBook(null)
    setShowForm(false)
    setError("")
  }

  function handleEdit(book: Book) {
    setEditingBook(book)
    setTitle(book.title)
    setAuthor(book.author)
    setCoverUrl(book.cover_url || "")
    setStatus(book.status)
    setRating(book.rating || 0)
    setYear(book.year)
    setNotes(book.notes || "")
    setShowForm(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const bookData = {
      title,
      author,
      cover_url: coverUrl || null,
      status,
      rating: rating || null,
      year,
      notes: notes || null,
    }

    if (editingBook) {
      const { error: updateError } = await supabase
        .from("books")
        .update(bookData)
        .eq("id", editingBook.id)

      if (updateError) {
        setError(updateError.message)
        setLoading(false)
        return
      }
    } else {
      const { error: insertError } = await supabase.from("books").insert(bookData)

      if (insertError) {
        setError(insertError.message)
        setLoading(false)
        return
      }
    }

    resetForm()
    fetchBooks()
    router.refresh()
    setLoading(false)
  }

  async function handleDelete(book: Book) {
    if (!confirm("Are you sure you want to delete this book?")) return

    await supabase.from("books").delete().eq("id", book.id)
    fetchBooks()
    router.refresh()
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-foreground">Books</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Book
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-lg border border-border bg-card p-6"
        >
          <h2 className="mb-4 font-medium text-foreground">
            {editingBook ? "Edit Book" : "Add New Book"}
          </h2>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Title</FieldLabel>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="The Great Gatsby"
                />
              </Field>
              <Field>
                <FieldLabel>Author</FieldLabel>
                <Input
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  required
                  placeholder="F. Scott Fitzgerald"
                />
              </Field>
            </div>
            <Field>
              <FieldLabel>Cover URL (optional)</FieldLabel>
              <Input
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="https://example.com/cover.jpg"
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field>
                <FieldLabel>Status</FieldLabel>
                <select
                  aria-label="Status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as typeof status)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="reading">Reading</option>
                  <option value="completed">Completed</option>
                  <option value="want-to-read">Want to Read</option>
                  <option value="dropped">Dropped</option>
                </select>
              </Field>
              <Field>
                <FieldLabel>Year</FieldLabel>
                <Input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(parseInt(e.target.value))}
                  required
                  min={2000}
                  max={2100}
                />
              </Field>
              <Field>
                <FieldLabel>Rating</FieldLabel>
                <div className="flex items-center gap-1 pt-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(rating === star ? 0 : star)}
                      aria-label={`${star} star${star === 1 ? "" : "s"}`}
                      aria-pressed={star <= rating}
                      className="p-0.5"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= rating
                            ? "fill-foreground text-foreground"
                            : "text-muted-foreground/30"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </Field>
            </div>
            <Field>
              <FieldLabel>Notes (optional)</FieldLabel>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What did you think about this book?"
                rows={3}
              />
            </Field>
          </FieldGroup>

          {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

          <div className="mt-4 flex gap-3">
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : editingBook ? "Save Changes" : "Add Book"}
            </Button>
            <Button type="button" variant="outline" onClick={resetForm}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {books.length > 0 ? (
        <div className="divide-y divide-border rounded-lg border border-border">
          {books.map((book) => (
            <div key={book.id} className="flex items-center gap-4 p-4">
              {book.cover_url ? (
                <img
                  src={book.cover_url}
                  alt={book.title}
                  className="h-16 w-11 shrink-0 rounded object-cover"
                />
              ) : (
                <div className="flex h-16 w-11 shrink-0 items-center justify-center rounded bg-muted text-muted-foreground">
                  📚
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h3 className="font-medium text-foreground">{book.title}</h3>
                <p className="text-sm text-muted-foreground">{book.author}</p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {book.status === "reading"
                      ? "Reading"
                      : book.status === "completed"
                      ? "Completed"
                      : book.status === "dropped"
                      ? "Dropped"
                      : "Want to Read"}
                  </span>
                  {book.rating && (
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: book.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3 w-3 fill-foreground text-foreground"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleEdit(book)}
                  aria-label={`Edit ${book.title}`}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(book)}
                  aria-label={`Delete ${book.title}`}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16 text-center">
          <p className="mb-4 text-muted-foreground">No books yet</p>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add your first book
          </Button>
        </div>
      )}
    </div>
  )
}
