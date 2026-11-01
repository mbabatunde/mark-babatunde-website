import { createClient } from '@supabase/supabase-js'
import { getSupabaseConfig } from './config'

// A cookie-free client for public reads. Reading cookies would force every
// page to render per request; without them, pages can be prerendered,
// cached, and prefetched, so navigating between them is instant.
export function createPublicClient() {
  const { url, key } = getSupabaseConfig()
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
