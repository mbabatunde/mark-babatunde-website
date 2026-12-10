import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  await supabase.auth.signOut()

  // Back to the login page on the same host, so it works on previews and
  // stays inside the form-action 'self' policy in next.config.mjs.
  return NextResponse.redirect(new URL("/admin/login", request.url), { status: 303 })
}
