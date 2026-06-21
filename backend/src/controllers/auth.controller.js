import { getSupabase } from "../config/supabase.js"
import { ApiError } from "../middleware/errorHandler.js"
import * as profileService from "../services/profile.service.js"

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

export async function register(req, res) {
  const { email, password, fullName, phone, address, role } = req.body

  if (!email || !password || !fullName || !role) {
    return res.status(400).json({
      success: false,
      message: "email, password, fullName, dan role wajib diisi",
    })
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
  const data = await profileService.upsertProfile(req.user.id, {
    role: role || req.user.role,
    fullName,
    phone,
    address,
    email: email || req.user.email,
  })
  res.json({ success: true, data })
}

export async function updateMe(req, res) {
  const supabase = getSupabase()
  const { fullName, phone, address, city, province } = req.body

  const updates = {}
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

  if (error) throw new ApiError(500, error.message)
  res.json({ success: true, data })
}
