import { createClient, type SupabaseClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

let browserClient: SupabaseClient | null = null

/** Hanya buat client di browser — hindari warning WebSocket saat SSR Next.js */
export function getSupabaseClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null
  if (!isSupabaseConfigured) return null
  if (!browserClient) {
    browserClient = createClient(supabaseUrl, supabaseAnonKey)
  }
  return browserClient
}

/** @deprecated gunakan getSupabaseClient() */
export const supabase = null as SupabaseClient | null

export type UserRole = "donor" | "recipient" | "admin"

export interface UserProfile {
  id: string
  role: UserRole
  full_name: string
  username?: string | null
  email?: string
  phone?: string
  address?: string
  city?: string
  province?: string
  status?: string
}
