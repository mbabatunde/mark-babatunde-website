import { put } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"
import { requireUser } from "@/lib/supabase/require-user"

// Vercel Functions accept request bodies up to 4.5 MB.
const MAX_BYTES = 4.5 * 1024 * 1024

export async function POST(request: NextRequest) {
  const { denied } = await requireUser()
  if (denied) return denied

  try {
    const file = (await request.formData()).get("file")

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only images can be uploaded" }, { status: 415 })
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Image is larger than 4.5 MB" }, { status: 413 })
    }

    const blob = await put(file.name, file, {
      access: "public",
      contentType: file.type,
      // Two uploads with the same name would otherwise fail.
      addRandomSuffix: true,
    })

    return NextResponse.json({ url: blob.url })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}
