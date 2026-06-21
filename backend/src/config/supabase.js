import { createClient } from "@supabase/supabase-js"
import ws from "ws"
import env, { assertSupabaseConfigured } from "./env.js"

let supabaseAdmin = null

export function getSupabase() {
  if (!supabaseAdmin) {
    assertSupabaseConfigured()
    supabaseAdmin = createClient(env.supabaseUrl, env.supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      // Node.js 20 butuh paket ws untuk Realtime (meski kita hanya pakai REST)
      realtime: { transport: ws },
    })
  }
  return supabaseAdmin
}

export function isSupabaseConfigured() {
  return Boolean(env.supabaseUrl && env.supabaseServiceKey)
}
