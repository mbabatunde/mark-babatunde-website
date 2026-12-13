"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Plus, Pencil, Trash2 } from "lucide-react"
import type { Album } from "@/lib/types"

export default function AdminMusicPage() {
  const [albums, setAlbums] = useState<Album[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingAlbum, setEditingAlbum] = useState<Album | null>(null)
  const [title, setTitle] = useState("")
  const [artist, setArtist] = useState("")
  const [coverUrl, setCoverUrl] = useState("")
  const [appleMusicUrl, setAppleMusicUrl] = useState("")
  const [listenedAt, setListenedAt] = useState(() => new Date().toISOString().split("T")[0])
  const [notes, setNotes] = useState("")
  // Out of 5, in quarter steps (some albums are 3.75). Empty means not rated yet.
  const [rating, setRating] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchAlbums()
  }, [])

  async function fetchAlbums() {
    const { data } = await supabase
      .from("albums")
      .select("*")
      .order("listened_at", { ascending: false })
    setAlbums(data || [])
  }

  function resetForm() {
    setTitle("")
    setArtist("")
    setCoverUrl("")
    setAppleMusicUrl("")
    setListenedAt(new Date().toISOString().split("T")[0])
    setNotes("")
    setRating("")
    setEditingAlbum(null)
    setShowForm(false)
    setError("")
  }

  function handleEdit(album: Album) {
    setEditingAlbum(album)
    setTitle(album.title)
    setArtist(album.artist)
    setCoverUrl(album.cover_url || "")
    setAppleMusicUrl(album.apple_music_url || "")
    setListenedAt(album.listened_at)
    setNotes(album.notes || "")
    setRating(album.rating !== null ? String(Number(album.rating)) : "")
    setShowForm(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const albumData = {
      title,
      artist,
      cover_url: coverUrl || null,
      apple_music_url: appleMusicUrl || null,
      listened_at: listenedAt,
      notes: notes || null,
      rating: rating ? Number(rating) : null,
    }

    if (editingAlbum) {
      const { error: updateError } = await supabase
        .from("albums")
        .update(albumData)
        .eq("id", editingAlbum.id)

      if (updateError) {
        setError(updateError.message)
        setLoading(false)
        return
      }
    } else {
      const { error: insertError } = await supabase.from("albums").insert(albumData)

      if (insertError) {
        setError(insertError.message)
        setLoading(false)
        return
      }
    }

    resetForm()
    fetchAlbums()
    router.refresh()
    setLoading(false)
  }

  async function handleDelete(album: Album) {
    if (!confirm("Are you sure you want to delete this album?")) return

    await supabase.from("albums").delete().eq("id", album.id)
    fetchAlbums()
    router.refresh()
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-foreground">Music</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Album
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-lg border border-border bg-card p-6"
        >
          <h2 className="mb-4 font-medium text-foreground">
            {editingAlbum ? "Edit Album" : "Add New Album"}
          </h2>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Album Title</FieldLabel>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="Abbey Road"
                />
              </Field>
              <Field>
                <FieldLabel>Artist</FieldLabel>
                <Input
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  required
                  placeholder="The Beatles"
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
            <Field>
              <FieldLabel>Apple Music URL (optional)</FieldLabel>
              <Input
                value={appleMusicUrl}
                onChange={(e) => setAppleMusicUrl(e.target.value)}
                placeholder="https://music.apple.com/..."
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Date Listened</FieldLabel>
                <Input
                  type="date"
                  value={listenedAt}
                  onChange={(e) => setListenedAt(e.target.value)}
                  required
                />
              </Field>
              <Field>
                <FieldLabel>Rating out of 5 (optional)</FieldLabel>
                <Input
                  type="number"
                  inputMode="decimal"
                  min={0.5}
                  max={5}
                  step={0.25}
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  placeholder="4.5"
                />
              </Field>
            </div>
            <Field>
              <FieldLabel>Notes (optional)</FieldLabel>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Your thoughts on this album..."
                rows={3}
              />
            </Field>
          </FieldGroup>

          {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

          <div className="mt-4 flex gap-3">
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : editingAlbum ? "Save Changes" : "Add Album"}
            </Button>
            <Button type="button" variant="outline" onClick={resetForm}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {albums.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {albums.map((album) => (
            <div key={album.id} className="group relative">
              <div className="aspect-square overflow-hidden rounded-lg bg-muted">
                {album.cover_url ? (
                  <img
                    src={album.cover_url}
                    alt={album.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <span className="text-4xl">♪</span>
                  </div>
                )}
              </div>
              <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                <button
                  type="button"
                  aria-label={`Edit ${album.title}`}
                  onClick={() => handleEdit(album)}
                  className="rounded-full bg-background/80 p-1.5"
                >
                  <Pencil className="h-4 w-4 text-foreground" />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${album.title}`}
                  onClick={() => handleDelete(album)}
                  className="rounded-full bg-background/80 p-1.5"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </button>
              </div>
              <h3 className="mt-2 truncate font-medium text-foreground">
                {album.title}
              </h3>
              <p className="truncate text-sm text-muted-foreground">
                {album.artist}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16 text-center">
          <p className="mb-4 text-muted-foreground">No albums yet</p>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add your first album
          </Button>
        </div>
      )}
    </div>
  )
}
