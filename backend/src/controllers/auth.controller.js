import { getSupabase } from "../config/supabase.js"
import { ApiError } from "../middleware/errorHandler.js"
import * as profileService from "../services/profile.service.js"
import { createClient } from "@supabase/supabase-js"
import env from "../config/env.js"
import { assertValidUsername, normalizeUsername } from "../utils/username.js"

export async function getMe(req, res) {
  const supabase = getSupabase()

  if (req.user.profile) {
    return res.json({ success: true, data: req.user.profile })
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", req.user.id)
    .single()

  if (error || !profile) {
    throw new ApiError(404, "Profil tidak ditemukan")
  }

  res.json({ success: true, data: profile })
}

const INVALID_LOGIN = "Username/email atau password salah"

/**
 * Login dengan username. Email dicari di server lalu login ke Supabase dilakukan
 * dari server, sehingga email pengguna tidak pernah terungkap ke browser.
 */
export async function loginWithUsername(req, res) {
  const { username, password } = req.body
  if (!username || !password) {
    return res.status(400).json({ success: false, message: "Username dan password wajib diisi" })
  }
  if (!env.supabaseAnonKey) {
    throw new ApiError(503, "SUPABASE_ANON_KEY belum diisi di backend/.env")
  }

  const email = await profileService.findEmailByUsername(normalizeUsername(username))
  if (!email) throw new ApiError(401, INVALID_LOGIN)

  // Client sekali pakai dengan anon key — jangan pakai client service-role bersama
  const authClient = createClient(env.supabaseUrl, env.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data, error } = await authClient.auth.signInWithPassword({ email, password })
  if (error || !data.session) throw new ApiError(401, INVALID_LOGIN)

  res.json({
    success: true,
    data: {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
    },
  })
}

export async function register(req, res) {
  const { email, password, fullName, phone, address, role } = req.body

  if (!email || !password || !fullName || !role || !req.body.username) {
    return res.status(400).json({
      success: false,
      message: "email, username, password, fullName, dan role wajib diisi",
    })
  }

  const username = assertValidUsername(req.body.username)
  if (await profileService.isUsernameTaken(username)) {
    throw new ApiError(409, "Username sudah dipakai")
  }

  if (!["donor", "recipient"].includes(role)) {
    return res.status(403).json({
      success: false,
      message: "Pendaftaran dengan role ini tidak diizinkan",
    })
  }

  const supabase = getSupabase()

  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      role,
      full_name: fullName,
      phone,
      address,
    },
  })

  if (authError) {
    throw new ApiError(400, authError.message)
  }

  const profile = await profileService.upsertProfile(authData.user.id, {
    role,
    username,
    fullName,
    phone,
    address,
    email,
  })

  res.status(201).json({
    success: true,
    data: { userId: authData.user.id, profile },
  })
}

export async function syncProfile(req, res) {
  const { role, fullName, phone, address, email } = req.body
  // Role tidak boleh diubah lewat endpoint ini. Role dari body hanya dipakai
  // saat profil belum ada, dan hanya untuk donor/recipient (bukan admin).
  const existingRole = req.user.profile?.role
  const safeRole = existingRole || (["donor", "recipient"].includes(role) ? role : "donor")
  const data = await profileService.upsertProfile(req.user.id, {
    role: safeRole,
    fullName,
    phone,
    address,
    email: email || req.user.email,
  })
  res.json({ success: true, data })
}

/**
 * Melengkapi profil setelah login Google pertama kali (username, peran, kontak).
 * Hanya bisa dipakai sekali: setelah username terisi, profil dianggap lengkap.
 * Peran hanya boleh dipilih oleh akun Google; akun lain tetap dengan perannya.
 */
export async function completeProfile(req, res) {
  const profile = req.user.profile
  if (!profile) throw new ApiError(404, "Profil tidak ditemukan")
  if (profile.username) throw new ApiError(409, "Profil sudah lengkap")
  if (profile.role === "admin") throw new ApiError(403, "Akun admin tidak dapat dilengkapi dari sini")

  const { role, fullName, phone, address } = req.body
  if (!fullName?.trim() || !phone?.trim() || !address?.trim()) {
    throw new ApiError(400, "Nama, nomor telepon, dan alamat wajib diisi")
  }

  const username = assertValidUsername(req.body.username)
  if (await profileService.isUsernameTaken(username, req.user.id)) {
    throw new ApiError(409, "Username sudah dipakai")
  }

  let nextRole = profile.role
  if (req.user.provider === "google") {
    if (!["donor", "recipient"].includes(role)) {
      throw new ApiError(400, "Pilih peran: donatur atau penerima")
    }
    nextRole = role
  }

  const { data, error } = await getSupabase()
    .from("profiles")
    .update({
      role: nextRole,
      username,
      full_name: fullName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", req.user.id)
    .is("username", null)
    .select("*")
    .maybeSingle()

  if (error) {
    if (error.code === "23505") throw new ApiError(409, "Username sudah dipakai")
    throw new ApiError(500, error.message)
  }
  if (!data) throw new ApiError(409, "Profil sudah lengkap")
  res.json({ success: true, data })
}

export async function updateMe(req, res) {
  const supabase = getSupabase()
  const { fullName, phone, address, city, province, username } = req.body

  const updates = {}
  if (username != null && username !== "") {
    const normalized = assertValidUsername(username)
    if (await profileService.isUsernameTaken(normalized, req.user.id)) {
      throw new ApiError(409, "Username sudah dipakai")
    }
    updates.username = normalized
  }
  if (fullName != null) updates.full_name = fullName
  if (phone != null) updates.phone = phone
  if (address != null) updates.address = address
  if (city != null) updates.city = city
  if (province != null) updates.province = province
  updates.updated_at = new Date().toISOString()

  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", req.user.id)
    .select("*")
    .single()

  if (error) {
    if (error.code === "23505") throw new ApiError(409, "Username sudah dipakai")
    throw new ApiError(500, error.message)
  }
  res.json({ success: true, data })
}
