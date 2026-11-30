import { getSupabaseClient, isSupabaseConfigured, type UserProfile } from "@/lib/supabase/client"
import {
  fetchProfile,
  getStoredProfile,
  passwordSignIn,
  saveSession,
  signInWithEmail,
  signOut,
} from "@/lib/auth/session"

export type AdminLoginStep =
  | { step: "enroll"; factorId: string; qrCode: string; secret: string }
  | { step: "verify"; factorId: string }
  | { step: "done" }

const NOT_ADMIN_MESSAGE = "Email atau password salah, atau akun ini bukan akun admin."

/**
 * Langkah 1: email + password. Hanya akun ber-role admin yang diizinkan lanjut.
 * Mengembalikan langkah MFA berikutnya (daftar authenticator baru atau verifikasi kode).
 */
export async function adminSignIn(email: string, password: string): Promise<AdminLoginStep> {
  const supabase = getSupabaseClient()

  // Mode demo tanpa Supabase: tidak ada MFA
  if (!isSupabaseConfigured || !supabase) {
    const { profile } = await signInWithEmail(email, password)
    if (profile.role !== "admin") {
      await signOut()
      throw new Error(NOT_ADMIN_MESSAGE)
    }
    return { step: "done" }
  }

  // email = email ATAU username
  const data = await passwordSignIn(email, password).catch((err: Error) => {
    // Pesan rate limit tetap ditampilkan; selain itu pakai pesan umum
    throw new Error(err.message.startsWith("Terlalu banyak") ? err.message : NOT_ADMIN_MESSAGE)
  })

  const profile = await fetchProfile(data.user.id)
  if (!profile || profile.role !== "admin") {
    await signOut()
    throw new Error(NOT_ADMIN_MESSAGE)
  }
  if (profile.status === "suspended") {
    await signOut()
    throw new Error("Akun admin ini dinonaktifkan.")
  }

  const { data: factors, error: factorError } = await supabase.auth.mfa.listFactors()
  if (factorError) throw new Error(factorError.message)

  const verified = factors.totp.find((f) => f.status === "verified")
  if (verified) return { step: "verify", factorId: verified.id }

  // Belum punya authenticator: bersihkan pendaftaran lama yang belum selesai, lalu daftar baru
  for (const f of factors.all.filter((f) => f.status !== "verified")) {
    await supabase.auth.mfa.unenroll({ factorId: f.id })
  }
  const { data: enroll, error: enrollError } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: `BagiRasa Admin ${new Date().toISOString().slice(0, 10)}`,
  })
  if (enrollError) throw new Error(enrollError.message)

  return { step: "enroll", factorId: enroll.id, qrCode: enroll.totp.qr_code, secret: enroll.totp.secret }
}

/** Langkah 2: verifikasi kode 6 digit dari aplikasi authenticator → sesi naik ke aal2 */
export async function adminVerifyCode(factorId: string, code: string): Promise<UserProfile> {
  const supabase = getSupabaseClient()
  if (!supabase) throw new Error("Supabase belum dikonfigurasi")

  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: code.trim() })
  if (error) throw new Error("Kode verifikasi salah atau sudah kedaluwarsa. Coba kode terbaru.")

  const { data } = await supabase.auth.getSession()
  const session = data.session
  if (!session) throw new Error("Sesi login tidak tersedia")

  const profile = await fetchProfile(session.user.id)
  if (!profile || profile.role !== "admin") {
    await signOut()
    throw new Error(NOT_ADMIN_MESSAGE)
  }

  saveSession(session.access_token, profile)
  return profile
}

/** Batalkan proses login admin yang belum selesai */
export async function adminCancelLogin() {
  await signOut()
}

/** Dipakai layout /admin: apakah sesi saat ini admin yang sudah lolos MFA? */
export async function hasVerifiedAdminSession(): Promise<boolean> {
  const stored = getStoredProfile()
  if (stored?.role !== "admin") return false

  const supabase = getSupabaseClient()
  if (!isSupabaseConfigured || !supabase) return true // mode demo

  const { data: sessionData } = await supabase.auth.getSession()
  if (!sessionData.session) return false

  const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  if (error) return false
  return data.currentLevel === "aal2"
}
