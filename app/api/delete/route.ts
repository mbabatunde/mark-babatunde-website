import { del } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"
import { requireUser } from "@/lib/supabase/require-user"

export async function DELETE(request: NextRequest) {
  const { denied } = await requireUser()
  if (denied) return denied

  try {
    const { url } = await request.json()

    // Only blobs from this store: never pass an arbitrary URL on to del().
    if (typeof url !== "string" || !URL.canParse(url) || !new URL(url).hostname.endsWith(".blob.vercel-storage.com")) {
      return NextResponse.json({ error: "Not a Blob URL" }, { status: 400 })
    }

    await del(url)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete error:", error)
    return NextResponse.json({ error: "Delete failed" }, { status: 500 })
  }
}
