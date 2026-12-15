import { getSupabaseClient, isSupabaseConfigured, type UserProfile, type UserRole } from "@/lib/supabase/client"
export type { UserProfile } from "@/lib/supabase/client"
import { authApi } from "@/lib/api/auth"
import { setDevAuth, DEV_USER_IDS } from "@/lib/api/client"

const TOKEN_KEY = "bagirasa_token"
const PROFILE_KEY = "bagirasa_profile"
export const AUTH_CHANGE_EVENT = "bagirasa:auth-changed"

function notifyAuthChange() {
  if (typeof window === "undefined") return
  window.dispatchEvent(new CustomEvent(AUTH_CHANGE_EVENT))
}

export function saveSession(accessToken: string, profile?: UserProfile) {
  if (typeof window === "undefined") return
  localStorage.setItem(TOKEN_KEY, accessToken)
  if (profile) localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  notifyAuthChange()
}

export function clearSession() {
  if (typeof window === "undefined") return
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(PROFILE_KEY)
  localStorage.removeItem("bagirasa_dev_role")
  localStorage.removeItem("bagirasa_dev_user_id")
  notifyAuthChange()
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem(TOKEN_KEY)
}

export function getStoredProfile(): UserProfile | null {
  if (typeof window === "undefined") return null
  const raw = localStorage.getItem(PROFILE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as UserProfile
  } catch {
    return null
  }
}

export async function fetchProfile(userId: string): Promise<UserProfile | null> {
  const supabase = getSupabaseClient()
  if (!supabase) return null
  const { data } = await supabase.from("profiles").select("*").eq("id", userId).single()
  if (!data) return null
  return data as UserProfile
}

export const USERNAME_REGEX = /^[a-z0-9_.]{3,30}$/
const INVALID_LOGIN = "Username/email atau password salah"
const NETWORK_ERROR =
  "Tidak dapat terhubung ke server autentikasi. Periksa koneksi internet Anda, lalu coba lagi."

/**
 * Login Supabase dengan email ATAU username.
 * Username diproses di backend (email tidak pernah dikirim ke browser),
 * lalu sesi yang dikembalikan dipasang ke client Supabase.
 */
export async function passwordSignIn(identifier: string, password: string) {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error("Supabase belum dikonfigurasi")

  const id = identifier.trim()
  if (id.includes("@")) {
    let result: Awaited<ReturnType<typeof supabase.auth.signInWithPassword>>
    try {
      result = await supabase.auth.signInWithPassword({ email: id, password })
    } catch {
      throw new Error(NETWORK_ERROR)
    }
    const { data, error } = result
    // Gangguan jaringan (status 0 / fetch gagal) dibedakan dari password salah
    if (error && (error.status === 0 || /fetch/i.test(error.message))) throw new Error(NETWORK_ERROR)
    if (error || !data.session) throw new Error(INVALID_LOGIN)
    return data
  }

  const res = await authApi.loginWithUsername({ username: id.toLowerCase(), password })
  const { accessToken, refreshToken } = res.data.data
  const { data, error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
  if (error || !data.session || !data.user) throw new Error(INVALID_LOGIN)
  return { user: data.user, session: data.session }
}

/** @param identifier email atau username */
export async function signInWithEmail(identifier: string, password: string) {
  const supabase = getSupabaseClient()
  if (!isSupabaseConfigured || !supabase) {
    return signInDevFallback(identifier)
  }

  const data = await passwordSignIn(identifier, password)
  const email = data.user.email ?? identifier

  let profile = await fetchProfile(data.user.id)
  if (!profile) {
    profile = {
      id: data.user.id,
      role: (data.user.user_metadata?.role as UserRole) || "donor",
      full_name: data.user.user_metadata?.full_name || email.split("@")[0],
      email: data.user.email ?? undefined,
      phone: data.user.user_metadata?.phone as string | undefined,
      address: data.user.user_metadata?.address as string | undefined,
    }
  } else if (!profile.full_name) {
    profile.full_name =
      data.user.user_metadata?.full_name || data.user.email?.split("@")[0] || "Pengguna"
  }

  saveSession(data.session.access_token, profile)
  return { user: data.user, profile, session: data.session }
}

export async function signUpWithEmail(payload: {
  email: string
  username: string
  password: string
  fullName: string
  phone: string
  address: string
  role: UserRole
}) {
  try {
    await authApi.register({
      email: payload.email,
      username: payload.username,
      password: payload.password,
      fullName: payload.fullName,
      phone: payload.phone,
      address: payload.address,
      role: payload.role,
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Pendaftaran gagal"
    if (msg.includes("fetch") || msg.includes("ECONNREFUSED")) {
      throw new Error(
        "Tidak bisa menghubungi server. Pastikan backend berjalan di http://localhost:4000 (npm run dev di folder backend).",
      )
    }
    throw new Error(msg)
  }

  return signInWithEmail(payload.email, payload.password)
}

function signInDevFallback(email: string) {
  let role: UserRole = "donor"
  let userId = DEV_USER_IDS.donor

  if (email.includes("admin")) {
    role = "admin"
    userId = DEV_USER_IDS.admin
  } else if (email.includes("recipient")) {
    role = "recipient"
    userId = DEV_USER_IDS.recipient
  }

  setDevAuth(role, userId)
  const profile: UserProfile = {
    id: userId,
    role,
    full_name: email.split("@")[0],
    email,
  }
  saveSession("dev-token", profile)
  return { profile, session: null, user: null }
}

export function redirectPathForRole(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin/dashboard"
    case "recipient":
      return "/recipient/dashboard"
    default:
      return "/donor/dashboard"
  }
}

export async function signOut() {
  const supabase = getSupabaseClient()
  if (supabase) await supabase.auth.signOut()
  clearSession()
}
