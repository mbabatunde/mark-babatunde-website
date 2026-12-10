import { NextResponse } from 'next/server'
import { createClient } from './server'

/**
 * For API routes that change things: returns the signed-in admin, or a 401
 * response to send back. proxy.ts only guards /admin pages, not /api.
 */
export async function requireUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { user: null, denied: NextResponse.json({ error: 'Not signed in' }, { status: 401 }) } as const
  }
  return { user, denied: null } as const
}
