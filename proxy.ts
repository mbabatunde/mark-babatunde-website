import { updateSession } from '@/lib/supabase/middleware'
import { type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

// Only the admin area needs a session. Checking it on public pages would add
// a round trip to Supabase Auth to every navigation.
export const config = {
  matcher: ['/admin/:path*'],
}
