import { getSupabase } from "../config/supabase.js"
import { ApiError } from "../middleware/errorHandler.js"

export async function upsertProfile(userId, payload) {
  const supabase = getSupabase()

  const row = {
    id: userId,
    role: payload.role,
    full_name: payload.fullName || payload.full_name || "",
    email: payload.email,
    phone: payload.phone || null,
    address: payload.address || null,
    city: payload.city || null,
    province: payload.province || null,
    status: payload.status || "active",
    updated_at: new Date().toISOString(),
  }
  // Username hanya ditulis jika diberikan, agar tidak menghapus username yang sudah ada
  if (payload.username) row.username = payload.username

  const { data, error } = await supabase.from("profiles").upsert(row).select("*").single()

  if (error) {
    if (error.code === "23505") throw new ApiError(409, "Username sudah dipakai")
    throw new ApiError(500, error.message)
  }
  return data
}

/** Cek apakah username sudah dipakai akun lain (case-insensitive) */
export async function isUsernameTaken(username, excludeUserId) {
  const supabase = getSupabase()
  let query = supabase.from("profiles").select("id").eq("username", username).limit(1)
  if (excludeUserId) query = query.neq("id", excludeUserId)
  const { data, error } = await query
  if (error) throw new ApiError(500, error.message)
  return (data || []).length > 0
}

/** Cari email akun berdasarkan username (dipakai hanya di server, tidak dikirim ke client) */
export async function findEmailByUsername(username) {
  const supabase = getSupabase()
  const { data } = await supabase
    .from("profiles")
    .select("email")
    .eq("username", username)
    .maybeSingle()
  return data?.email ?? null
}

export async function listProfiles({ search, role } = {}) {
  const supabase = getSupabase()
  let query = supabase
    .from("profiles")
    .select("id, full_name, email, phone, role, status, created_at")
    .order("created_at", { ascending: false })

  if (role) query = query.eq("role", role)
  if (search) {
    query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`)
  }

  const { data, error } = await query
  if (error) throw new ApiError(500, error.message)

  const donorIds = (data || []).filter((p) => p.role === "donor").map((p) => p.id)
  const recipientIds = (data || []).filter((p) => p.role === "recipient").map((p) => p.id)

  let donationCounts = {}
  let requestCounts = {}

  if (donorIds.length) {
    const { data: donations } = await supabase.from("donations").select("donor_id").in("donor_id", donorIds)
    for (const d of donations || []) {
      donationCounts[d.donor_id] = (donationCounts[d.donor_id] || 0) + 1
    }
  }

  if (recipientIds.length) {
    const { data: requests } = await supabase
      .from("donation_requests")
      .select("recipient_id")
      .in("recipient_id", recipientIds)
    for (const r of requests || []) {
      requestCounts[r.recipient_id] = (requestCounts[r.recipient_id] || 0) + 1
    }
  }

  return (data || []).map((p) => ({
    id: p.id,
    name: p.full_name,
    email: p.email || "—",
    phone: p.phone || "—",
    role: p.role,
    status: p.status,
    joinDate: p.created_at
      ? new Date(p.created_at).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "—",
    donations: donationCounts[p.id] || 0,
    requestsAccepted: requestCounts[p.id] || 0,
  }))
}

export async function updateUserStatus(userId, status) {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from("profiles")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", userId)
    .select("*")
    .single()

  if (error) throw new ApiError(500, error.message)
  if (!data) throw new ApiError(404, "Pengguna tidak ditemukan")
  return data
}

export async function countProfiles() {
  const supabase = getSupabase()
  const { count, error } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true })

  if (error) throw new ApiError(500, error.message)
  return count || 0
}
