import { getSupabase } from "../config/supabase.js"
import { mapDonation } from "../utils/mappers.js"
import { ApiError } from "../middleware/errorHandler.js"
import { uploadDonationImage } from "./storage.service.js"
import { geocodeLocation } from "../utils/geocode.js"

async function loadProfiles(supabase, donorIds, recipientIds) {
  const ids = [...new Set([...donorIds, ...recipientIds].filter(Boolean))]
  if (!ids.length) return new Map()

  const { data } = await supabase.from("profiles").select("id, full_name, role").in("id", ids)
  return new Map((data || []).map((p) => [p.id, p]))
}

export async function listDonations({ status, search, donorId, verifiedOnly }) {
  const supabase = getSupabase()
  let query = supabase.from("donations").select("*").order("submitted_at", { ascending: false })

  if (donorId) query = query.eq("donor_id", donorId)
  if (status) query = query.eq("status", status)
  // Hanya donasi terverifikasi yang masih punya sisa porsi yang ditawarkan
  if (verifiedOnly) query = query.eq("status", "verified").gt("portions_remaining", 0)
  if (search) {
    query = query.or(`food_name.ilike.%${search}%,location.ilike.%${search}%`)
  }

  const { data, error } = await query
  if (error) throw new ApiError(500, error.message)

  const profiles = await loadProfiles(
    supabase,
    data.map((d) => d.donor_id),
    data.map((d) => d.recipient_id),
  )

  return data.map((row) =>
    mapDonation(row, profiles.get(row.donor_id), profiles.get(row.recipient_id)),
  )
}

export async function getDonationById(id) {
  const supabase = getSupabase()
  const { data: row, error } = await supabase.from("donations").select("*").eq("id", id).single()
  if (error || !row) throw new ApiError(404, "Donasi tidak ditemukan")

  const profiles = await loadProfiles(supabase, [row.donor_id], [row.recipient_id])
  return mapDonation(row, profiles.get(row.donor_id), profiles.get(row.recipient_id))
}


export async function geocodeExistingDonations() {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from("donations")
    .select("id, location, city")
    .is("latitude", null)

  if (error) throw new ApiError(500, error.message)

  let geocoded = 0
  for (const row of data || []) {
    const text = [row.location, row.city].filter(Boolean).join(", ")
    console.log(`[geocode] mencoba: "${text}"`)
    const coords = await geocodeLocation(text)
    if (coords.latitude !== null) {
      await supabase
        .from("donations")
        .update({ latitude: coords.latitude, longitude: coords.longitude })
        .eq("id", row.id)
      geocoded++
    }
    // Nominatim rate limit: max 1 req/sec
    await new Promise((r) => setTimeout(r, 1100))
  }

  return { geocoded, total: data?.length ?? 0 }
}

export async function createDonation(donorId, body) {
  const supabase = getSupabase()

  const imageUrl = await uploadDonationImage(body.image || body.imageUrl, donorId)

  const locationText = [body.location, body.city].filter(Boolean).join(", ")
  const coords = await geocodeLocation(locationText)

  // Jumlah porsi harus berupa bilangan bulat agar bisa dibagi ke beberapa penerima
  const portions = Number.parseInt(body.portions ?? body.quantity, 10)
  if (!Number.isInteger(portions) || portions < 1) {
    throw new ApiError(400, "Jumlah harus berupa angka minimal 1")
  }

  const payload = {
    donor_id: donorId,
    portions_total: portions,
    portions_remaining: portions,
    food_name: body.foodName,
    category: body.category,
    description: body.description || null,
    quantity: body.quantity,
    quantity_unit: body.quantityUnit || null,
    expiry_date: body.expiryDate,
    expiry_time: body.expiryTime || null,
    location: body.location,
    city: body.city || null,
    image_url: imageUrl,
    notes: body.notes || null,
    contact_person: body.contactPerson || null,
    phone: body.phone || null,
    status: "pending",
    latitude: coords.latitude,
    longitude: coords.longitude,
  }

  const { data, error } = await supabase.from("donations").insert(payload).select("*").single()
  if (error) throw new ApiError(500, error.message)

  const profiles = await loadProfiles(supabase, [donorId], [])
  return mapDonation(data, profiles.get(donorId), null)
}

/**
 * Selaraskan status donasi dengan permohonan-permohonannya:
 * - masih ada sisa porsi                     → verified (tetap ditawarkan)
 * - porsi habis, ada penerima belum selesai  → dikirim
 * - porsi habis, semua penerima sudah konfirmasi → diterima
 */
export async function refreshDonationStatus(donationId) {
  const supabase = getSupabase()
  const { data: donation } = await supabase
    .from("donations")
    .select("id, status, portions_remaining")
    .eq("id", donationId)
    .maybeSingle()
  if (!donation || !["verified", "dikirim", "diterima"].includes(donation.status)) return

  const { data: accepted } = await supabase
    .from("donation_requests")
    .select("delivery_status")
    .eq("donation_id", donationId)
    .eq("status", "accepted")

  let next = "verified"
  if (donation.portions_remaining <= 0) {
    const all = accepted || []
    next = all.length > 0 && all.every((r) => r.delivery_status === "completed") ? "diterima" : "dikirim"
  }
  if (next !== donation.status) {
    await supabase.from("donations").update({ status: next }).eq("id", donationId)
  }
}

export async function verifyDonation(id, { approved, rejectionReason }) {
  const supabase = getSupabase()
  const now = new Date().toISOString()

  const updates = approved
    ? { status: "verified", verified_at: now, rejected_at: null, rejection_reason: null }
    : {
        status: "rejected",
        rejected_at: now,
        rejection_reason: rejectionReason || "Tidak memenuhi kriteria kelayakan konsumsi",
      }

  const { data, error } = await supabase
    .from("donations")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single()

  if (error) throw new ApiError(500, error.message)
  if (!data) throw new ApiError(404, "Donasi tidak ditemukan")

  if (approved) {
    await supabase.from("tracking_events").insert([
      { donation_id: id, step_order: 1, label: "Donasi Diterima", completed: true, occurred_at: data.submitted_at },
      { donation_id: id, step_order: 2, label: "Terverifikasi Admin", completed: true, occurred_at: now },
      { donation_id: id, step_order: 3, label: "Pickup Driver", completed: false },
      { donation_id: id, step_order: 4, label: "Sedang Dikirim", completed: false },
      { donation_id: id, step_order: 5, label: "Diterima Penerima", completed: false },
    ])
  }

  const profiles = await loadProfiles(supabase, [data.donor_id], [])
  return mapDonation(data, profiles.get(data.donor_id), null)
}

export async function deleteDonation(id, donorId) {
  const supabase = getSupabase()
  const { data: existing } = await supabase
    .from("donations")
    .select("id, status, donor_id")
    .eq("id", id)
    .single()

  if (!existing) throw new ApiError(404, "Donasi tidak ditemukan")
  if (existing.donor_id !== donorId) throw new ApiError(403, "Bukan donasi Anda")
  if (existing.status !== "pending") throw new ApiError(400, "Hanya donasi pending yang bisa dihapus")

  const { error } = await supabase.from("donations").delete().eq("id", id)
  if (error) throw new ApiError(500, error.message)
}

export async function getTracking(donationId) {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from("tracking_events")
    .select("*")
    .eq("donation_id", donationId)
    .order("step_order")

  if (error) throw new ApiError(500, error.message)
  return (data || []).map((e) => ({
    status: e.label,
    time: e.occurred_at
      ? new Date(e.occurred_at).toLocaleString("id-ID")
      : "Menunggu",
    completed: e.completed,
  }))
}
