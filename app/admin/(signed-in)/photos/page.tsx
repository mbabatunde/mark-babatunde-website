"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Plus, Trash2, Upload } from "lucide-react"
import type { Photo } from "@/lib/types"

export default function AdminPhotosPage() {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [uploading, setUploading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [caption, setCaption] = useState("")
  const [takenAt, setTakenAt] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState("")
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchPhotos()
  }, [])

  async function fetchPhotos() {
    const { data } = await supabase
      .from("photos")
      .select("*")
      .order("created_at", { ascending: false })
    setPhotos(data || [])
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedFile) return

    setUploading(true)
    setError("")

    try {
      const formData = new FormData()
      formData.append("file", selectedFile)

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!uploadResponse.ok) {
        throw new Error("Upload failed")
      }

      const { url } = await uploadResponse.json()

      const { error: insertError } = await supabase.from("photos").insert({
        url,
        caption: caption || null,
        taken_at: takenAt || null,
      })

      if (insertError) throw insertError

      setCaption("")
      setTakenAt("")
      setSelectedFile(null)
      setShowForm(false)
      fetchPhotos()
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(photo: Photo) {
    if (!confirm("Are you sure you want to delete this photo?")) return

    await fetch("/api/delete", {
      method: "DELETE",
      body: JSON.stringify({ url: photo.url }),
    })

    await supabase.from("photos").delete().eq("id", photo.id)
    fetchPhotos()
    router.refresh()
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-foreground">Photos</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-2 h-4 w-4" />
          Upload Photo
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleUpload}
          className="mb-8 rounded-lg border border-border bg-card p-6"
        >
          <h2 className="mb-4 font-medium text-foreground">Upload New Photo</h2>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="photo-file">Photo</FieldLabel>
              <div className="flex items-center gap-4">
                <Input
                  id="photo-file"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  required
                />
              </div>
            </Field>
            <Field>
              <FieldLabel htmlFor="photo-caption">Caption (optional)</FieldLabel>
              <Input
                id="photo-caption"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="A beautiful sunset…"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="photo-date">Date taken (optional)</FieldLabel>
              <Input
                id="photo-date"
                type="date"
                value={takenAt}
                onChange={(e) => setTakenAt(e.target.value)}
              />
            </Field>
          </FieldGroup>

          {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}

          <div className="mt-4 flex gap-3">
            <Button type="submit" disabled={uploading || !selectedFile}>
              <Upload className="mr-2 h-4 w-4" />
              {uploading ? "Uploading…" : "Upload"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {photos.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {photos.map((photo) => (
            <div key={photo.id} className="group relative">
              <div className="aspect-square overflow-hidden rounded-lg bg-muted">
                <img
                  src={photo.url}
                  alt={photo.caption || "Photo"}
                  className="h-full w-full object-cover"
                />
              </div>
              <button
                type="button"
                aria-label={photo.caption ? `Delete photo: ${photo.caption}` : "Delete photo"}
                onClick={() => handleDelete(photo)}
                className="absolute right-2 top-2 rounded-full bg-background/80 p-1.5 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </button>
              {photo.caption && (
                <p className="mt-1 truncate text-sm text-muted-foreground">
                  {photo.caption}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16 text-center">
          <p className="mb-4 text-muted-foreground">No photos yet</p>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Upload your first photo
          </Button>
        </div>
      )}
    </div>
  )
}
